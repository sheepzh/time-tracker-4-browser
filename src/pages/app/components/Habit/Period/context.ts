/**
 * Copyright (c) 2024 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { listPeriods } from '@api/sw/period'
import { localReactive, useProvide, useProvider, useRequest } from '@hooks'
import type { StatRange } from '@util/day'
import { MAX_PERIOD_ORDER } from "@util/period"
import { createObjectGuard } from 'typescript-guard'
import { computed, type ComputedRef, type Ref } from "vue"
import { useHabitFilter } from "../context"
import { isChartType, isPeriodSize, type ChartType, type PeriodRange, type PeriodSize } from './types'

type FilterOption = {
    periodSize: PeriodSize
    chartType: ChartType
}

const isFilterOption = createObjectGuard<FilterOption>({
    periodSize: isPeriodSize,
    chartType: isChartType,
})

type Data = {
    curr: tt4b.period.Row[]
    prev: tt4b.period.Row[]
}

type Context = {
    data: Ref<Data>
    filter: FilterOption
    range: ComputedRef<PeriodRange>
}

const computeRange = (range: StatRange): PeriodRange => {
    const dateLength = range.days()
    const { start, end } = range
    return {
        curr: [start.toPeriodKey(0), end.toPeriodKey(MAX_PERIOD_ORDER)],
        prev: [start.addDays(-dateLength).toPeriodKey(0), start.prev().toPeriodKey(MAX_PERIOD_ORDER)],
    }
}

const NAMESPACE = 'habitPeriod'

export const initProvider = () => {
    const globalFilter = useHabitFilter()
    const periodRange = computed(() => computeRange(globalFilter.dateRange))
    const filter = localReactive<FilterOption>(
        'habit_period_filter', isFilterOption, { periodSize: 1, chartType: 'average' }
    )

    const { data } = useRequest(async () => {
        const { curr: currRange, prev: prevRange } = periodRange.value || {}
        const periodSize = filter.periodSize
        const [curr, prev] = await Promise.all([
            listPeriods({ range: currRange, size: periodSize }),
            listPeriods({ range: prevRange, size: periodSize }),
        ])
        return { curr, prev }
    }, {
        deps: [periodRange, () => filter.chartType, () => filter.periodSize],
        defaultValue: { curr: [], prev: [] },
    })

    useProvide<Context>(NAMESPACE, { data, filter, range: periodRange })

    return { filter, periodRange }
}

export const usePeriod = () => useProvider<Context, 'data' | 'filter' | 'range'>(NAMESPACE, 'data', 'range', 'filter')