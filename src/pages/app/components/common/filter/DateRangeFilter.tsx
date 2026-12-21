/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { t } from "@app/locale"
import { ArrowLeft, ArrowRight } from '@element-plus/icons-vue'
import { useDayOffset, useXsState } from '@hooks'
import { Button, DateRangePicker, type DateRangePickerProps } from '@pages/ui'
import type { DayRange } from '@util/day'
import { computed, defineComponent, toRef } from "vue"

type Props = ModelValue<DayRange | undefined>
    & Pick<DateRangePickerProps, 'clearable' | 'shortcuts' | 'min' | 'max'>
    & { shiftStep?: number }

const ALL_PROPS: (keyof Props)[] = ["clearable", "max", "min", "modelValue", "onChange", "shortcuts", "shiftStep"]

const useRange = (props: Props) => {
    const backwardDisabled = computed(() => {
        const start = props.modelValue?.start
        return !start || (!!props.min && start <= props.min)
    })

    const forwardDisabled = computed(() => {
        const end = props.modelValue?.end
        return !end || (!!props.max && end >= props.max)
    })

    const shift = (multiple: number) => {
        const { modelValue, onChange, shiftStep = 1 } = props
        onChange?.(modelValue?.shift(shiftStep * multiple))
    }

    const clearable = toRef(props, "clearable", true)

    const shortcuts = computed(() => {
        const { shortcuts } = props
        if (!shortcuts?.length) return undefined
        return clearable.value ? [...shortcuts, { text: t(msg => msg.button.clear) }] : shortcuts
    })

    return { backwardDisabled, forwardDisabled, clearable, shortcuts, shift }
}

const DefaultRange = defineComponent<Props>(props => {
    const { backwardDisabled, forwardDisabled, shortcuts, clearable, shift } = useRange(props)
    const { today, weekStart } = useDayOffset()
    return () => (
        <div class='flex gap-px w-fit'>
            <Button
                disabled={backwardDisabled.value}
                icon={<ArrowLeft class='rtl:-scale-x-100' />}
                onClick={() => shift(-1)}
                class='rounded-e-none! py-2! px-1.25!'
            />
            <DateRangePicker
                class='w-60 rounded-none'
                modelValue={props.modelValue}
                weekStart={weekStart.value}
                today={today.value}
                min={props.min}
                max={props.max}
                shortcuts={shortcuts.value}
                onChange={val => props.onChange?.(val)}
                clearable={clearable.value}
            />
            <Button
                disabled={forwardDisabled.value}
                icon={<ArrowRight class='rtl:-scale-x-100' />}
                onClick={() => shift(1)}
                class='rounded-s-none! py-2! px-1.25!'
            />
        </div>
    )
}, { props: ALL_PROPS })

const XsRange = defineComponent<Props>(_ => {
    return () => {/** todo */ }
}, { props: ALL_PROPS })

const DateRangeFilter = defineComponent<Props>(props => {
    const isXs = useXsState()
    return () => isXs.value ? <XsRange {...props} /> : <DefaultRange {...props} />
}, { props: ALL_PROPS })

export default DateRangeFilter