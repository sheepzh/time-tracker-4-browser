/**
 * Copyright (c) 2024 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { isTimeFormat } from '@app/util/types'
import { localReactive, useDayOffset, useProvide, useProvider } from '@hooks'
import type { StatRange } from '@util/day'
import { createObjectGuard } from 'typescript-guard'
import { watch } from 'vue'

type FilterOption = {
    timeFormat: tt4b.ui.TimeFormat
    dateRange: StatRange
}

type Context = {
    filter: FilterOption
}

const NAMESPACE = 'habit'

export const initHabit = () => {
    const { today } = useDayOffset()
    const filter = localReactive<FilterOption, 'timeFormat'>(`${NAMESPACE}_filter`,
        createObjectGuard({ timeFormat: isTimeFormat }), { timeFormat: "default" }, { dateRange: today.value.rangeTo(-7) }
    )
    watch(today, val => filter.dateRange = val.rangeTo(-7), { once: true })
    useProvide<Context>(NAMESPACE, { filter })
}

export const useHabitFilter = () => useProvider<Context, 'filter'>(NAMESPACE, "filter").filter