/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import db from "@db/period-database"
import DateIterator from '@util/date-iterator'
import { StatDay, StatRange } from '@util/day'
import { merge } from "./components/period-calculator"

function dateStrBetween([start, end]: tt4b.period.KeyRange): string[] {
    const dayRange = StatRange.of(StatDay.ofPeriod(start), StatDay.ofPeriod(end))
    return [...DateIterator.of(dayRange)]
}

export async function selectPeriods(param: tt4b.period.Query): Promise<tt4b.period.Row[]> {
    let { range, size = 1 } = param
    if (!Number.isInteger(size) || size <= 1) size = 1

    if (range === undefined) {
        const results = await db.getAll()
        return merge(results, size)
    }
    const allDates = dateStrBetween(range)
    const results = await db.getBatch(allDates)
    return merge(results, size)
}

export async function batchDeletePeriods(start: tt4b.period.Key, end: tt4b.period.Key): Promise<void> {
    const allDates = dateStrBetween([start, end])
    await db.batchDelete(allDates)
}
