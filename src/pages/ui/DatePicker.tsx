import { Calendar, CircleClose } from '@element-plus/icons-vue'
import { useSwitch } from '@hooks'
import { dateFmt } from '@i18n'
import type { Day, Month } from '@util/day'
import { stopPropagationAfter } from '@util/document'
import { defineComponent, type FunctionalComponent } from 'vue'
import { Icon } from './Icon'
import { Popover } from './Popover'
import type { AttrProps } from './utils/common'
import { CalendarPanel, PickerInput, type CalendarPanelProps } from './utils/date-picker'

type DatePickerProps = AttrProps & ModelValue<Day | undefined>
    & Pick<CalendarPanelProps, 'weekStart' | 'today' | 'min' | 'max'>
    & {
        clearable?: boolean
        onMonthChange?: ArgCallback<Month>
    }

type TriggerProps = {
    text: string
    clearable?: boolean
    onClear: ArgCallback<MouseEvent>
}

const DefaultTrigger: FunctionalComponent<TriggerProps> = ({ text, clearable, onClear }) => <>
    <Icon class='flex-none text-fg-placeholder text-sm'><Calendar /></Icon>
    <PickerInput name='date' value={text} class='w-full' />
    <span
        class={[
            'inline-flex items-center flex-none text-fg-placeholder text-sm cursor-pointer hover:text-fg-weak',
            'opacity-0 invisible pointer-events-none',
            clearable && 'group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto',
        ]}
        onClick={onClear}
    >
        <Icon><CircleClose /></Icon>
    </span>
</>

export const DatePicker = defineComponent<DatePickerProps>((props, { slots }) => {
    const [visible, _, hide] = useSwitch(false)
    const fmt = dateFmt({ year: 'numeric', month: '2-digit', day: '2-digit' })
    const pickDate = (day?: Day) => {
        props.onChange?.(day)
        hide()
    }
    return () => (
        <Popover
            visible={visible.value}
            onChange={val => visible.value = val}
            class={[
                'inline-flex',
                !slots.trigger && [
                    'group items-center box-border h-8 px-2.5 transition-colors duration-100',
                    'border border-solid rounded bg-surface align-middle border-line hover:border-primary cursor-pointer',
                    visible.value && 'border-primary',
                ]
            ]}
            placement='bottom'
            offset={8}
            bare
            panelClass='ui-date-panel w-81 p-4 border border-solid border-line-lighter rounded bg-surface-overlay shadow-card text-fg leading-7.5'
            v-slots={{
                reference: () => slots.trigger?.() ?? (
                    <DefaultTrigger
                        text={props.modelValue?.format(fmt) ?? ''}
                        clearable={props.clearable && !!props.modelValue}
                        onClear={ev => stopPropagationAfter(ev, () => pickDate())}
                    />
                ),
                default: () => (
                    <CalendarPanel
                        modelValue={props.modelValue ?? props.today}
                        weekStart={props.weekStart}
                        today={props.today}
                        selected={props.modelValue?.rangeTo(0)}
                        min={props.min}
                        max={props.max}
                        onChange={pickDate}
                        onMonthChange={props.onMonthChange}
                        v-slots={{ cell: slots.cell }}
                    />
                )
            }}
        />
    )
}, { props: ['modelValue', 'weekStart', 'today', 'clearable', 'min', 'max', 'onChange', 'onMonthChange'] })