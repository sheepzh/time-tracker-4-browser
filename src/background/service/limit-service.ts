/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { broadcast2Tabs } from "@api/chrome/tab"
import db, { type LimitRecord } from "@db/limit-database"
import { sum } from "@util/array"
import type { StatDay } from '@util/day'
import { MILL_PER_MINUTE, MILL_PER_SECOND } from "@util/day"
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

    const allEffective = await selectLimit({ url, effective: true })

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

function addFocusForEach(item: tt4b.limit.Item, focusTime: number, durationMill: number, delayDuration: number): [met: boolean, reminder: boolean] {
    const before = calcTimeState(item, durationMill, delayDuration)
    item.waste += focusTime
    // Fast increase
    item.weeklyWaste += focusTime
    const after = calcTimeState(item, durationMill, delayDuration)
    const met = (before.daily !== 'LIMITED' && after.daily === 'LIMITED') || (before.weekly !== 'LIMITED' && after.weekly === 'LIMITED')
    const reminder = (before.daily === 'NORMAL' && after.daily === 'REMINDER') || (before.weekly === 'NORMAL' && after.weekly === 'REMINDER')
    return [met, reminder]
}

/**
 * Increase visit count
 * @returns the rules is limited
 */
export async function incLimitVisit(host: string, url: string): Promise<tt4b.limit.Item[]> {
    if (await siteHolder.isWhitelist(host, url)) return []

    const allEffective = await selectLimit({ url, effective: true })
    const { limitDelayDuration: delayDuration } = await optionHolder.get()
    const result: tt4b.limit.Item[] = []
    const today = await getToday()
    await db.increaseVisit(today.toString(), allEffective.map(item => item.id))
    allEffective.forEach(item => {
        // Fast increase
        item.visit++
        item.weeklyVisit++

        hasLimited(item, delayDuration) && result.push(item)
    })
    return result
}

export async function delayLimit(url: string): Promise<void> {
    const limitedItems = await selectLimit({ url, effective: true, limited: true })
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
