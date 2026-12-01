/**
 * Copyright (c) 2023 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { isCircle, type Circle } from '@app/components/Analysis/types'
import { DateRangeFilter } from '@app/components/common/filter'
import type { DateRangeShortcut } from '@app/components/common/filter/DateRangeFilter'
import { I18nKey, t } from "@app/locale"
import { useDayOffset } from '@hooks'
import { Flex } from '@pages/components'
import type { StatDay } from '@util/day'
import { ElRadioButton, ElRadioGroup } from 'element-plus'
import { defineComponent } from "vue"
import { useAnalysisTrendCircle, useAnalysisTrendDateRange } from "./context"

const buildShortcuts = (today: StatDay) => [7, 15, 30, 90, 180].map(n => ({
    text: t(msg => msg.calendar.range.lastDays, { n }),
    value: today.rangeTo(1 - n),
} satisfies DateRangeShortcut))

const CIRCLES: Record<Circle, I18nKey> = {
    daily: msg => msg.analysis.trend.daily,
    weekly: msg => msg.analysis.trend.weekly,
}

const _default = defineComponent(() => {
    const dateRange = useAnalysisTrendDateRange()
    const circle = useAnalysisTrendCircle()
    const { today } = useDayOffset()

    return () => (
        <Flex justify='space-between'>
            <DateRangeFilter
                modelValue={dateRange.value}
                disabledDate={date => date > today.value}
                shortcuts={buildShortcuts(today.value)}
                clearable={false}
                shiftStep={circle.value === 'weekly' ? 7 : 1}
                onChange={range => range && (dateRange.value = range)}
            />
            <ElRadioGroup modelValue={circle.value} onChange={val => isCircle(val) && (circle.value = val)}>
                {Object.entries(CIRCLES).map(([v, l]) => <ElRadioButton value={v} label={t(l)} />)}
            </ElRadioGroup>
        </Flex>
    )
})

export default _default