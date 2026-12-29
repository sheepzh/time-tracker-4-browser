/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { StatDay } from '@util/day'
import { isRecord, isVector2 } from '@util/guard'
import { createArrayGuard, createGuard, createObjectGuard, createOptionalGuard, isInt, isOptionalBoolean, isOptionalInt, isString } from 'typescript-guard'
import BaseDatabase from "./common/base-database"
import { REMAIN_WORD_PREFIX } from "./common/constant"
import { extractNamespace, isExportData, isLegacyVersion } from './common/migratable'
import type { BrowserMigratable } from './types'

const KEY = REMAIN_WORD_PREFIX + 'LIMIT'

type DateRecords = {
    [date: string]: {
        mill: number
        visit: number
        delay?: number
    }
}

export type LimitRecord = tt4b.limit.Rule & {
    records: DateRecords
}

type PartialRule = MakeRequired<Partial<tt4b.limit.Rule>, 'name' | 'cond'>

const isValidRow = createObjectGuard<PartialRule>({
    id: isOptionalInt,
    name: isString,
    cond: createArrayGuard(isString),
    time: isOptionalInt,
    count: isOptionalInt,
    weekly: isOptionalInt,
    weeklyCount: isOptionalInt,
    visitTime: isOptionalInt,
    enabled: isOptionalBoolean,
    locked: isOptionalBoolean,
    weekdays: createOptionalGuard(createArrayGuard(createGuard(val => isInt(val) && val >= 0 && val <= 6))),
    allowDelay: isOptionalBoolean,
    periods: createOptionalGuard(createArrayGuard(isVector2)),
    mediaOnly: isOptionalBoolean,
})

const isValidImportRows = createArrayGuard(isValidRow)

type ItemValue = {
    /**
     * ID
     */
    i: number
    /**
     * Condition
     */
    c: string[]
    /**
     * Name
     */
    n: string
    /**
     * Limited time, second
     */
    t?: number
    /**
     * Limited count
     */
    ct?: number
    /**
     * Limited time weekly, second
     */
    wt?: number
    /**
     * Limited count weekly
     */
    wct?: number
    /**
     * Limited time per visit, second
     */
    v?: number
    /**
     * Forbidden periods
     */
    p?: Vector<2>[]
    /**
     * Enabled flag
     */
    e: boolean
    /**
     * Locked flag
     */
    l: boolean
    /**
     * Allow to delay
     */
    ad: boolean
    /**
     * Effective days
     */
    wd?: number[]
    /**
     * Media-only tracking flag
     */
    mo?: boolean
    /**
     * Date records
     */
    r?: {
        [date: string]: {
            /**
            * Milliseconds
            */
            m: number
            /**
             * Visit count
             */
            c: number
            /**
             * Delay count
             */
            d?: number
        }
    }
}

const cvtItem2Rec = (item: ItemValue): LimitRecord => {
    const { i, n, c, t, v, p, e, l, ad, wd, wt, r, ct, wct, mo } = item
    const records: DateRecords = {}
    Object.entries(r || {}).forEach?.(([date, { m, d, c }]) => records[date] = { mill: m, delay: d, visit: c })
    return {
        id: i,
        name: n,
        cond: c,
        time: t,
        count: ct,
        weekly: wt,
        weeklyCount: wct,
        visitTime: v,
        periods: p?.map(i => [i?.[0], i?.[1]]),
        enabled: e,
        allowDelay: !!ad,
        weekdays: wd,
        mediaOnly: mo || undefined,
        records: records,
        locked: l,
    }
}

type Items = Record<number, ItemValue>

function migrate(exist: Items, toMigrate: unknown) {
    if (!isRecord(toMigrate)) return
    const ids = Object.keys(exist).map(Number).filter(Number.isFinite)
    const idBase = (ids.length ? Math.max(...ids) : 0) + 1
    Object.values(toMigrate).forEach((value, idx) => {
        const id = idBase + idx
        const itemValue: ItemValue = value as ItemValue
        const { c, n, t, e, l, ad, v, p } = itemValue
        exist[id] = {
            i: id, c, n, t, e: !!e, l: !!l, ad: !!ad, v, p,
            r: {},
        }
    })
}

function cvtRule2Item(rule: tt4b.limit.Rule): ItemValue {
    const { id, name, cond, time, count, weekly, weeklyCount, visitTime, periods, enabled, locked, allowDelay, weekdays, mediaOnly } = rule
    return {
        i: id, n: name, c: cond, t: time, ct: count, wt: weekly, wct: weeklyCount,
        v: visitTime, p: periods,
        e: !!enabled, l: !!locked, ad: !!allowDelay,
        wd: weekdays,
        mo: mediaOnly || undefined,
    }
}

/**
 * Time limit
 *
 * @since 0.2.2
 */
class LimitDatabase extends BaseDatabase implements BrowserMigratable<'__limit__'> {
    namespace: '__limit__' = '__limit__'
    // Serialize read-modify-write operations so concurrent focus/media ticks do not overwrite each other
    private writeQueue: Promise<unknown> = Promise.resolve()

    private enqueue<T>(fn: () => Promise<T>): Promise<T> {
        const next = this.writeQueue.then(fn, fn)
        this.writeQueue = next.catch(() => { })
        return next
    }

    private async getItems(): Promise<Items> {
        let items = await this.storage.getOne<Items>(KEY) || {}
        return items
    }

    private update(items: Items): Promise<void> {
        const boundaryApprox = StatDay.ofLabel(new Date()).addDays(-10).toString()
        // Clear early date
        Object.values(items).forEach(item => {
            const records = item.r
            if (!records) return
            const keys2Del = Object.keys(records).filter(k => k <= boundaryApprox)
            keys2Del.forEach(k => delete records[k])
        })
        return this.setByKey(KEY, items)
    }

    async all(): Promise<LimitRecord[]> {
        const items = await this.getItems()
        return Object.values(items).map(cvtItem2Rec)
    }

    batchUpdate(rules: tt4b.limit.Rule[]): Promise<void> {
        if (!rules.length) return Promise.resolve()
        return this.enqueue(async () => {
            const items = await this.getItems()
            rules.forEach(rule => {
                const id = rule.id
                const exist = items[id]
                if (!exist) return
                items[id] = { ...exist, ...cvtRule2Item(rule) }
            })
            await this.update(items)
        })
    }

    add(data: Omit<tt4b.limit.Rule, 'id'>): Promise<number> {
        return this.enqueue(async () => {
            const items = await this.getItems()

            const lastId = Object.values(items)
                .map(e => e.i)
                .filter(i => !!i)
                .sort((a, b) => b - a)?.[0] ?? 0
            const id = lastId + 1

            items[id] = cvtRule2Item({ id, ...data })
            await this.update(items)
            return id
        })
    }

    batchRemove(ids: number[]): Promise<void> {
        return this.enqueue(async () => {
            const items = await this.getItems()
            ids.forEach(id => delete items[id])
            await this.update(items)
        })
    }

    updateWaste(date: string, toUpdate: { [id: number]: number }): Promise<void> {
        if (!Object.keys(toUpdate).length) return Promise.resolve()
        return this.enqueue(async () => {
            const items = await this.getItems()
            Object.entries(toUpdate).forEach(([k, waste]) => {
                const id = parseInt(k)
                const entry = items[id]
                if (!entry) return
                const records = entry.r = entry.r || {}
                const record = records[date] = records[date] || { m: 0, c: 0 }
                record.m = waste
            })
            await this.update(items)
        })
    }

    increaseVisit(date: string, ids: number[]): Promise<void> {
        if (!ids?.length) return Promise.resolve()
        return this.enqueue(async () => {
            const items = await this.getItems()
            ids.forEach(id => {
                const entry = items[id]
                if (!entry) return
                const records = entry.r = entry.r || {}
                const record = records[date] = records[date] || { m: 0, c: 0 }
                record.c++
            })
            await this.update(items)
        })
    }

    updateDelayCount(date: string, toUpdate: tt4b.limit.Item[]): Promise<void> {
        if (!toUpdate?.length) return Promise.resolve()
        return this.enqueue(async () => {
            const items = await this.getItems()
            toUpdate.forEach(({ id, delayCount }) => {
                const entry = items[id]
                if (!entry) return
                const records = entry.r = entry.r || {}
                const record = records[date] = records[date] || { m: 0, c: 0 }
                record.d = delayCount
            })
            await this.update(items)
        })
    }

    async importData(data: unknown): Promise<void> {
        if (!isExportData(data)) return
        if (isLegacyVersion(data)) {
            return this.importLegacyData(data)
        }

        const rows = extractNamespace(data, this.namespace, isValidImportRows) ?? []
        for (const row of rows) {
            const toImport: Omit<tt4b.limit.Rule, 'id'> = {
                name: row.name,
                cond: row.cond,
                time: row.time,
                count: row.count,
                weekly: row.weekly,
                weeklyCount: row.weeklyCount,
                visitTime: row.visitTime,
                periods: row.periods,
                enabled: row.enabled ?? true,
                locked: row.locked ?? false,
                allowDelay: row.allowDelay ?? false,
                weekdays: row.weekdays ?? [],
                mediaOnly: row.mediaOnly || undefined,
            }
            await this.add(toImport)
        }
    }

    /**
     * @deprecated Only for legacy data, will be removed in future version
     */
    private async importLegacyData(data: unknown): Promise<void> {
        if (!isRecord(data)) return
        let toImport = data[KEY]
        const exists = await this.getItems()
        migrate(exists, toImport)
        this.setByKey(KEY, exists)
    }

    exportData(): Promise<tt4b.limit.Rule[]> {
        return this.all()
    }
}

const limitDatabase = new LimitDatabase()

export default limitDatabase
