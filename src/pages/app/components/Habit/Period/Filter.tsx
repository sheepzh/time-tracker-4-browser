/**
 * Copyright (c) 2024 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { t } from '@app/locale'
import { RadioButton, RadioGroup, Select, type SelectOption } from '@pages/ui'
import { defineComponent } from 'vue'
import { usePeriod } from './context'
import { type ChartType, isChartType, isPeriodSize } from './types'

const PERIODS: SelectOption[] = [
    { value: 1, label: t(msg => msg.habit.period.sizes.fifteen) },
    { value: 2, label: t(msg => msg.habit.period.sizes.halfHour) },
    { value: 4, label: t(msg => msg.habit.period.sizes.hour) },
    { value: 8, label: t(msg => msg.habit.period.sizes.twoHour) },
]

const CHARTS: Record<ChartType, string> = {
    average: t(msg => msg.habit.period.chartType.average),
    trend: t(msg => msg.habit.period.chartType.trend),
    stack: t(msg => msg.habit.period.chartType.stack),
}

const _default = defineComponent(() => {
    const { filter } = usePeriod()

    return () => (
        <div class='flex justify-between'>
            <Select
                modelValue={filter.periodSize}
                options={PERIODS}
                onChange={val => isPeriodSize(val) && (filter.periodSize = val)}
            />
            <RadioGroup
                modelValue={filter.chartType}
                onChange={val => isChartType(val) && (filter.chartType = val)}
            >
                {Object.entries(CHARTS).map(([value, label]) => <RadioButton value={value}>{label}</RadioButton>)}
            </RadioGroup>
        </div>
    )
})

export default _default
