import { Calendar, CircleClose } from '@element-plus/icons-vue'
import { dateFmt, tDateRangeSeparator } from '@i18n'
import { Day, DayRange } from '@util/day'
import { stopPropagationAfter } from '@util/document'
import { computed, defineComponent, ref, toRef, watch } from 'vue'
import { Icon } from './Icon'
import { Popover } from './Popover'
import type { AttrProps } from './utils/common'
import { CalendarPanel, isDisabled, PickerInput, type CalendarPanelProps } from './utils/date-picker'
import { t } from './utils/i18n'

export type DateRangeShortcut = {
    text: string
    value?: DayRange
}

type Size = 'default' | 'small'

export type DateRangePickerProps = AttrProps & ModelValue<DayRange | undefined>
    & Pick<CalendarPanelProps, 'weekStart' | 'today' | 'min' | 'max'>
    & {
        size?: Size
        clearable?: boolean
        shortcuts?: DateRangeShortcut[]
    }

const useSelection = (props: DateRangePickerProps, onFinish: ArgCallback<DayRange>) => {
    const selecting = ref(false)
    const tempStart = ref<Day>()
    const hoverDate = ref<Day>()

    const pickDate = (day: Day) => {
        if (isDisabled(day, props.min, props.max)) return
        if (selecting.value) {
            const start = tempStart.value
            start && onFinish(start.rangeTo(day))
        } else {
            selecting.value = true
            tempStart.value = day
            hoverDate.value = undefined
        }
    }

    const hoverCell = (day?: Day) => selecting.value && (hoverDate.value = day)

    const displayRange = computed(() => {
        if (!selecting.value) return props.modelValue
        const start = tempStart.value
        return start?.rangeTo(hoverDate.value ?? start)
    })

    const reset = () => {
        selecting.value = false
        tempStart.value = undefined
        hoverDate.value = undefined
    }

    return { pickDate, hoverCell, displayRange, reset }
}

export const DateRangePicker = defineComponent<DateRangePickerProps>(props => {
    const size = toRef(props, 'size', 'default')
    const open = ref(false)

    const changeVal = (val: DayRange | undefined) => {
        props.onChange?.(val)
        open.value = false
    }

    const selection = useSelection(props, changeVal)
    watch(open, val => val && selection.reset())

    const panelMonths = computed(() => {
        const range = props.modelValue
        if (!range) return props.today.toMonth().next().firstDay().rangeTo(props.today)
        const sm = range.start.toMonth()
        return sm.contains(range.end) ? sm.firstDay().prev().rangeTo(range.end) : range
    })

    const fmt = dateFmt({ year: 'numeric', month: '2-digit', day: '2-digit' })
    const showClear = computed(() => !!props.clearable && !!props.modelValue)

    return () => (
        <Popover
            class={[
                'ui-range-editor group box-border px-2.5 border border-solid border-line rounded bg-surface align-middle transition-colors duration-100 hover:border-primary cursor-pointer',
                size.value === 'default' && 'h-8',
                size.value === 'small' && 'h-6',
                open.value && 'border-primary',
            ]}
            visible={open.value}
            onChange={val => open.value = val}
            placement='bottom'
            offset={8}
            bare
            panelClass='ui-date-range-panel flex items-stretch border border-solid border-line-lighter rounded bg-surface-overlay shadow-card text-fg leading-7.5'
            v-slots={{
                reference: () => <>
                    <Icon class='flex-none text-fg-placeholder text-sm'><Calendar /></Icon>
                    <PickerInput
                        name='startDate'
                        size={size.value}
                        value={props.modelValue?.start.format(fmt)}
                        placeholder={t(msg => msg.date.startDate)}
                        class='w-[39%]'
                    />
                    <span class={[
                        'inline-flex items-center justify-center flex-1 px-1.5 text-fg-strong',
                        size.value === 'small' && 'text-xs leading-6',
                        size.value === 'default' && 'text-sm',
                    ]}>
                        {tDateRangeSeparator()}
                    </span>
                    <PickerInput
                        name='endDate'
                        size={size.value}
                        value={props.modelValue?.end.format(fmt)}
                        placeholder={t(msg => msg.date.endDate)}
                        class='w-[39%]'
                    />
                    <span
                        class={[
                            'inline-flex items-center flex-none text-fg-placeholder text-sm cursor-pointer hover:text-fg-weak opacity-0 invisible pointer-events-none',
                            showClear.value && 'group-hover:opacity-100 group-hover:visible group-hover:pointer-events-auto',
                        ]}
                        onClick={ev => stopPropagationAfter(ev, () => changeVal(undefined))}
                    >
                        <Icon><CircleClose /></Icon>
                    </span>
                </>,
                default: () => <>
                    {props.shortcuts?.length ? (
                        <div class='flex-none box-border w-32.5 pt-1.5 border-0 border-e border-solid border-line-light overflow-auto'>
                            {props.shortcuts.map((shortcut, idx) => (
                                <button
                                    key={idx}
                                    type='button'
                                    class='block border-none w-full m-0 p-0 ps-3 outline-none bg-transparent text-fg font-[inherit] text-sm leading-7 text-start cursor-pointer hover:text-primary focus-visible:text-primary'
                                    onClick={() => changeVal(shortcut.value)}
                                >
                                    {shortcut.text}
                                </button>
                            ))}
                        </div>
                    ) : undefined}
                    <div class='flex flex-none w-161'>
                        <CalendarPanel
                            class='w-1/2 p-4 border-0 border-e border-solid border-line-light'
                            modelValue={panelMonths.value.start}
                            selected={selection.displayRange.value}
                            weekStart={props.weekStart}
                            today={props.today}
                            min={props.min}
                            max={props.max}
                            onChange={selection.pickDate}
                            onHover={selection.hoverCell}
                        />
                        <CalendarPanel
                            class='w-1/2 p-4'
                            modelValue={panelMonths.value.end}
                            selected={selection.displayRange.value}
                            weekStart={props.weekStart}
                            today={props.today}
                            min={props.min}
                            max={props.max}
                            onChange={selection.pickDate}
                            onHover={selection.hoverCell}
                        />
                    </div>
                </>,
            }}
        >
        </Popover>
    )
}, {
    props: ['modelValue', 'onChange', 'weekStart', 'today', 'size', 'clearable', 'min', 'max', 'shortcuts'],
})