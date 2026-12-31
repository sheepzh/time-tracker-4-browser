/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { broadcast2Tabs } from "@api/chrome/tab"
import db, { type LimitRecord } from "@db/limit-database"
import { sum } from "@util/array"
import { MILL_PER_MINUTE, MILL_PER_SECOND, splitStatDays, type StatDay } from '@util/day'
import FIFOCache from '@util/fifo-cache'
import { hasLimited, isEffective, matches, meetTimeLimit } from "@util/limit"
import { getToday, getWeekStartDay } from './components/calendar'
import optionHolder from "./components/option-holder"
import siteHolder from './site-service/holder'

export async function selectLimit(param?: tt4b.limit.Query): Promise<tt4b.limit.Item[]> {
    const { enabled, url, query, id, limited, effective } = param ?? {}
    const today = await getToday()
    const weekStart = await getWeekStartDay()
    const startDate = today.weekStart(weekStart)
    const weekday = today.weekday()

    let list = await db.all()

    if (enabled) list = list.filter(item => item.enabled)
    if (id) list = list.filter(item => item.id === id)
    if (url) list = list.filter(item => matches(item.cond, url))
    if (query) list = list.filter(({ cond }) => matches(cond, query) || cond.some(c => c.includes(query)))

    let items = list.map(rec => cvtRecord2Item(rec, today, startDate))

    if (limited) {
        const { limitDelayDuration } = await optionHolder.get()
        items = items.filter(item => hasLimited(item, limitDelayDuration))
    }
    if (effective || enabled) items = items.filter(item => item.enabled)
    if (effective) items = items.filter(item => isEffective(item.weekdays, weekday))

    return items
}

function cvtRecord2Item({ records, ...others }: LimitRecord, today: StatDay, weekStart: StatDay) {
    const todayStr = today.toString()
    const weekStartStr = weekStart.toString()
    const todayRec = records[todayStr]
    const thisWeekRec = Object.entries(records)
        .filter(([k]) => k >= weekStartStr && k <= todayStr)
        .map(([, v]) => v)
    const weeklyWaste = sum(thisWeekRec.map(r => r.mill ?? 0))
    const weeklyDelayCount = sum(thisWeekRec.map(r => r.delay ?? 0))
    const weeklyVisit = sum(thisWeekRec.map(r => r.visit ?? 0))
    return {
        ...others,
        waste: todayRec?.mill ?? 0,
        visit: todayRec?.visit ?? 0,
        delayCount: todayRec?.delay ?? 0,
        weeklyWaste,
        weeklyDelayCount,
        weeklyVisit,
    }
}

export const noticeLimitChanged = () => broadcast2Tabs('limitChanged')

export async function removeLimitRules(ids: number[]): Promise<void> {
    if (!ids.length) return
    await db.batchRemove(ids)
    await noticeLimitChanged()
}

type IncreaseResult = {
    limited: tt4b.limit.Item[]
    reminder?: tt4b.limit.ReminderInfo
}

/**
 * Add time
 *
 * @param url url
 * @param focusTime time, milliseconds
 * @returns the rules is limit cause of this operation
 */
export async function addLimitFocusTime(host: string, url: string, focusTime: number): Promise<IncreaseResult> {
    if (await siteHolder.isWhitelist(host, url)) return { limited: [] }

    // Media-only rules are updated exclusively by addLimitMediaTime
    const allEffective = (await selectLimit({ url, effective: true })).filter(item => !item.mediaOnly)
    if (!allEffective.length) return { limited: [] }

    const toUpdate: { [cond: string]: number } = {}
    const limited: tt4b.limit.Item[] = []
    const needReminder: tt4b.limit.Item[] = []

    const { limitReminder, limitReminderDuration = 0, limitDelayDuration } = await optionHolder.get()
    const durationMill = limitReminder ? limitReminderDuration * MILL_PER_MINUTE : 0
    allEffective.forEach(item => {
        const [met, reminder] = addFocusForEach(item, focusTime, durationMill, limitDelayDuration)
        met && limited.push(item)
        reminder && needReminder.push(item)
        toUpdate[item.id] = item.waste
    })
    const result: IncreaseResult = { limited }
    if (needReminder?.length) {
        result.reminder = {
            items: needReminder,
            duration: limitReminderDuration,
        }
    }
    const today = await getToday()
    await db.updateWaste(today.toString(), toUpdate)
    return result
}

// Tracks the latest counted end timestamp per rule ID to avoid double-counting across tabs
const MEDIA_LIMIT_END_CACHE = new FIFOCache<number>(100)
// Serialize media ticks so overlapping tabs always read the latest committed waste
let mediaWriteQueue: Promise<unknown> = Promise.resolve()

/**
 * Add media (audible) playback time for rules with mediaOnly enabled
 */
export function addLimitMediaTime(host: string, url: string, start: number, end: number): Promise<IncreaseResult> {
    const run = () => doAddLimitMediaTime(host, url, start, end)
    const next = mediaWriteQueue.then(run, run)
    mediaWriteQueue = next.catch(() => { })
    return next
}

async function doAddLimitMediaTime(host: string, url: string, start: number, end: number): Promise<IncreaseResult> {
    if (start >= end || await siteHolder.isWhitelist(host, url)) return { limited: [] }

    const today = await getToday()
    const weekStart = await getWeekStartDay()
    const startDate = today.weekStart(weekStart)
    const weekday = today.weekday()
    const todayStr = today.toString()
    const weekStartStr = startDate.toString()

    const records = (await db.all()).filter(rec =>
        rec.enabled
        && rec.mediaOnly
        && isEffective(rec.weekdays, weekday)
        && matches(rec.cond, url)
    )
    if (!records.length) return { limited: [] }

    const { dayStart, limitReminder, limitReminderDuration = 0, limitDelayDuration } = await optionHolder.get()
    const durationMill = limitReminder ? limitReminderDuration * MILL_PER_MINUTE : 0

    const toUpdateByDate: Record<string, Record<number, number>> = {}
    const limited: tt4b.limit.Item[] = []
    const needReminder: tt4b.limit.Item[] = []

    records.forEach(rec => {
        const cacheKey = String(rec.id)
        const realStart = Math.max(MEDIA_LIMIT_END_CACHE.get(cacheKey) ?? 0, start)
        if (realStart >= end) return

        const byDate = splitStatDays(realStart, end, dayStart)
        if (!byDate.size) return

        const item = cvtRecord2Item(rec, today, startDate)
        const before = calcTimeState(item, durationMill, limitDelayDuration)

        for (const [day, ms] of byDate) {
            const dayStr = day.toString()
            const prev = rec.records[dayStr]?.mill ?? 0
            const dateUpdates = toUpdateByDate[dayStr] = toUpdateByDate[dayStr] || {}
            dateUpdates[item.id] = prev + ms
            if (dayStr === todayStr) item.waste += ms
            if (dayStr >= weekStartStr && dayStr <= todayStr) item.weeklyWaste += ms
        }

        const after = calcTimeState(item, durationMill, limitDelayDuration)
        const [met, reminder] = judgeTimeTransition(before, after)
        met && limited.push(item)
        reminder && needReminder.push(item)
        MEDIA_LIMIT_END_CACHE.set(cacheKey, Math.max(end, realStart))
    })

    for (const [date, updates] of Object.entries(toUpdateByDate)) {
        await db.updateWaste(date, updates)
    }

    const result: IncreaseResult = { limited }
    if (needReminder.length) {
        result.reminder = {
            items: needReminder,
            duration: limitReminderDuration,
        }
    }
    return result
}

type TimeLimitState = 'NORMAL' | 'REMINDER' | 'LIMITED'

type LimitTimeStateResult = {
    daily: TimeLimitState
    weekly: TimeLimitState
}

function calcTimeState(item: tt4b.limit.Item, reminderMills: number, delayDuration: number): LimitTimeStateResult {
    const res: LimitTimeStateResult = { daily: 'NORMAL', weekly: 'NORMAL' }
    const {
        time, waste, delayCount,
        weekly, weeklyWaste, weeklyDelayCount,
        allowDelay,
    } = item || {}
    const dailyMs = (time ?? 0) * MILL_PER_SECOND
    const weeklyMs = (weekly ?? 0) * MILL_PER_SECOND
    const delayDaily = { count: delayCount ?? 0, duration: delayDuration, allow: !!allowDelay }
    const delayWeekly = { count: weeklyDelayCount ?? 0, duration: delayDuration, allow: !!allowDelay }
    if (meetTimeLimit({ wasted: waste, maxLimit: dailyMs }, delayDaily)) res.daily = 'LIMITED'
    else if (reminderMills && meetTimeLimit({ wasted: waste + reminderMills, maxLimit: dailyMs }, delayDaily)) res.daily = 'REMINDER'
    if (meetTimeLimit({ wasted: weeklyWaste, maxLimit: weeklyMs }, delayWeekly)) res.weekly = 'LIMITED'
    else if (reminderMills && meetTimeLimit({ wasted: weeklyWaste + reminderMills, maxLimit: weeklyMs }, delayWeekly)) res.weekly = 'REMINDER'
    return res
}

function judgeTimeTransition(before: LimitTimeStateResult, after: LimitTimeStateResult): [met: boolean, reminder: boolean] {
    const met = (before.daily !== 'LIMITED' && after.daily === 'LIMITED') || (before.weekly !== 'LIMITED' && after.weekly === 'LIMITED')
    const reminder = (before.daily === 'NORMAL' && after.daily === 'REMINDER') || (before.weekly === 'NORMAL' && after.weekly === 'REMINDER')
    return [met, reminder]
}

function addFocusForEach(item: tt4b.limit.Item, focusTime: number, durationMill: number, delayDuration: number): [met: boolean, reminder: boolean] {
    const before = calcTimeState(item, durationMill, delayDuration)
    item.waste += focusTime
    // Fast increase
    item.weeklyWaste += focusTime
    const after = calcTimeState(item, durationMill, delayDuration)
    return judgeTimeTransition(before, after)
}

/**
 * Increase visit count
 * @returns the rules is limited
 */
export async function incLimitVisit(host: string, url: string): Promise<tt4b.limit.Item[]> {
    if (await siteHolder.isWhitelist(host, url)) return []

    const allEnabled = await selectLimit({ enabled: true, url })
    const { limitDelayDuration: delayDuration } = await optionHolder.get()
    const result: tt4b.limit.Item[] = []
    const today = await getToday()
    await db.increaseVisit(today.toString(), allEnabled.map(item => item.id))
    allEnabled.forEach(item => {
        // Fast increase
        item.visit++
        item.weeklyVisit++

        hasLimited(item, delayDuration) && result.push(item)
    })
    return result
}

export async function delayLimit(url: string): Promise<void> {
    const limitedItems = await selectLimit({ url, enabled: true, limited: true })
    limitedItems
        .filter(item => item.allowDelay)
        .forEach(rule => {
            rule.delayCount++
            rule.weeklyDelayCount++
        })

    const today = await getToday()
    await db.updateDelayCount(today.toString(), limitedItems)
    await noticeLimitChanged()
}

export async function updateLimitRules(rules: tt4b.limit.Rule[]): Promise<void> {
    await db.batchUpdate(rules)
    await noticeLimitChanged()
}

export async function createLimitRule(rule: Omit<tt4b.limit.Rule, 'id'>): Promise<number> {
    const id = await db.add(rule)
    await noticeLimitChanged()
    return id
}
