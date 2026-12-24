/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { CategoryFilter, DateRangeFilter, InputFilter, TimeFormatFilter } from '@app/components/common/filter'
import { FilterList, type FilterListFixedParam } from '@app/Layout/Content'
import { t } from '@app/locale'
import { useDayOffset } from '@hooks'
import type { DateRangeShortcut } from '@pages/ui'
import type { Day } from '@util/day'
import { defineComponent } from "vue"
import { useRecord } from '../context'
import MergeFilterItem from "./MergeFilterItem"
import RangeFilter from './RangeFilter'

const buildShortCuts = (today: Day): DateRangeShortcut[] => [
    { text: t(msg => msg.calendar.range.today), value: today.rangeTo(0) },
    { text: t(msg => msg.calendar.range.yesterday), value: today.prev().rangeTo(0) },
    ...[7, 30, 60].map(n => ({
        text: t(msg => msg.calendar.range.lastDays, { n }),
        value: today.rangeTo(-n),
    })),
]

const _default = defineComponent<{}>(() => {
    const { filter } = useRecord()
    const { today } = useDayOffset()

    return () => (
        <FilterList v-slots={{
            default: () => <>
                <InputFilter
                    class='w-45'
                    query={filter.query}
                    placeholder='example.com'
                    onSearch={str => filter.query = str}
                />
                <DateRangeFilter
                    max={today.value}
                    shortcuts={buildShortCuts(today.value)}
                    modelValue={filter.dateRange}
                    onChange={val => filter.dateRange = val}
                />
                <CategoryFilter
                    disabled={filter.siteMerge === 'domain' || filter.siteMerge === 'group'}
                    modelValue={filter.cateIds}
                    onChange={val => filter.cateIds = val}
                />
                <TimeFormatFilter
                    modelValue={filter.timeFormat}
                    onChange={val => filter.timeFormat = val}
                />
                <MergeFilterItem />
            </>,
            fixed: ({ close }: FilterListFixedParam) => <RangeFilter onClose={close} />,
        }} />
    )
})

export default _default