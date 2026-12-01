import { isValidGroup } from "@api/chrome/tabGroups"
import db from "@db/stat-database"
import type { StatMap } from '@util/day'
import { resultOf } from "@util/stat"
import { getToday } from './components/calendar'
import optionHolder from "./components/option-holder"
import siteHolder from './site-service/holder'

export type ItemIncContext = {
    host: string
    url: string
    groupId?: number
}

export async function addFocusTime(context: ItemIncContext, focusTime: number): Promise<void> {
    const { host, url, groupId } = context

    const resultSet: Record<string, tt4b.core.Result> = { [host]: resultOf(focusTime, 0) }
    const virtualSites = await siteHolder.matchVirtual(url)
    virtualSites.forEach(({ host }) => resultSet[host] = resultOf(focusTime, 0))

    const now = await getToday()

    await db.batchAccumulate(resultSet, now)

    const { countTabGroup } = await optionHolder.get()
    countTabGroup && isValidGroup(groupId) && db.accumulateGroup(groupId, now, resultOf(focusTime, 0))
}

export async function addRunTime(host: string, dateTime: StatMap<number>) {
    for (const [date, run] of dateTime) {
        await db.accumulate(host, date, { focus: 0, time: 0, run })
    }
}

export async function addMediaTime(host: string, dateTime: StatMap<number>) {
    for (const [date, media] of dateTime) {
        await db.accumulate(host, date, { focus: 0, time: 0, media })
    }
}

export async function increaseVisit(context: ItemIncContext) {
    const { host, url, groupId } = context
    const resultSet = { [host]: resultOf(0, 1) }
    const virtualSites = await siteHolder.matchVirtual(url)
    virtualSites.forEach(({ host }) => resultSet[host] = resultOf(0, 1))

    const today = await getToday()

    await db.batchAccumulate(resultSet, today)

    const { countTabGroup } = await optionHolder.get()
    countTabGroup && isValidGroup(groupId) && await db.accumulateGroup(groupId, today, resultOf(0, 1))
}

export async function getTodayResult(host: string) {
    const option = await optionHolder.get()
    if (!option.printInConsole) return undefined
    const today = await getToday()
    return await db.get(host, today)
}