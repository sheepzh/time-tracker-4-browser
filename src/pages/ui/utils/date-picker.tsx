import { ArrowLeft, ArrowRight, DArrowLeft, DArrowRight } from '@element-plus/icons-vue'
import { useShadow } from '@hooks'
import { dateFmt, tWeekDays } from '@i18n'
import { rotate } from '@util/array'
import DateIterator from '@util/date-iterator'
import { Day, DayRange, Month, MonthRange, YearRange } from '@util/day'
import { computed, defineComponent, h, ref, watch, type Component, type FunctionalComponent } from 'vue'
import { Icon } from '../Icon'
import type { AttrProps } from './common'

export const isDisabled = (day: Day, min?: Day, max?: Day) => (min && min > day) || (max && max < day)

type DateTableProps = AttrProps & {
    month: Month
    weekStart: tt4b.WeekStart
    min?: Day
    max?: Day
    onPick?: ArgCallback<Day>
    onHover?: ArgCallback<Day | undefined>
}

const getWeeks = (month: Month, weekStart: tt4b.WeekStart): DayRange[] => {
    const monthEnd = month.lastDay()
    const result: DayRange[] = []
    for (let ws = month.firstDay().weekStart(weekStart); ws <= monthEnd; ws = ws.addDays(7)) {
        result.push(ws.rangeTo(6))
    }
    return result
}

const getWeekdays = (weekStart: tt4b.WeekStart) => {
    const days = tWeekDays()
    rotate(days, 1 - weekStart)
    return days
}

export const DateTable: FunctionalComponent<DateTableProps> = (
    { month, weekStart, min, max, onPick, onHover },
    { attrs, slots },
) => (
    <table
        {...attrs}
        class='ui-date-table w-full table-fixed border-collapse text-xs select-none'
        onMouseleave={() => onHover?.(undefined)}
    >
        <thead>
            <tr>
                {getWeekdays(weekStart).map((weekday, idx) => (
                    <th key={idx} class='p-1.25 border-0 border-b border-solid border-line-lighter text-fg font-normal'>
                        {weekday}
                    </th>
                ))}
            </tr>
        </thead>
        <tbody>
            {getWeeks(month, weekStart).map((week, idx) => (
                <tr key={idx}>
                    {[...DateIterator.of(week, d => [d, isDisabled(d, min, max)] as const)].map(([d, disabled]) => (
                        <td
                            key={d.toString()}
                            class={[
                                'relative box-border w-8 h-7.5 py-1 px-0 text-center cursor-pointer',
                                (disabled || !month.contains(d)) && 'text-fg-placeholder',
                                disabled ? 'cursor-not-allowed' : 'hover:text-primary',
                            ]}
                            onClick={() => !disabled && onPick?.(d)}
                            onMouseenter={() => !disabled && onHover?.(d)}
                        >
                            {slots.cell?.(d)}
                        </td>
                    ))}
                </tr>
            ))}
        </tbody>
    </table>
)

type MonthTableProps = {
    year: number
    selected?: MonthRange
    isDisabled?: Converter<Month, boolean | undefined>
    onPick?: ArgCallback<Month>
}

const MonthTable: FunctionalComponent<MonthTableProps> = ({ year, selected, isDisabled, onPick }) => {
    const fmt = dateFmt({ month: 'short' })
    return (
        <table class='ui-month-table w-full table-fixed border-collapse text-xs select-none'>
            <tbody>
                {Array.from({ length: 4 }, (_, row) => (
                    <tr key={row}>
                        {Array.from({ length: 3 }, (_, col) => {
                            const month = Month.ofYm(year, row * 3 + col + 1)
                            const disabled = isDisabled?.(month)
                            const bound = selected?.start.equals(month) || selected?.end.equals(month)
                            return { month, disabled, bound }
                        }).map(({ month, disabled, bound }) => (
                            <td
                                key={month.toString()}
                                class={['relative h-12.5 p-0 text-center', disabled ? 'cursor-not-allowed' : 'cursor-pointer']}
                                onClick={() => !disabled && onPick?.(month)}
                            >
                                <span class={[
                                    'mx-auto flex items-center justify-center w-13.5 h-9 rounded-full leading-9 text-center',
                                    disabled ? 'bg-fill-light text-fg-placeholder'
                                        : bound ? 'bg-primary text-white' : 'hover:text-primary'
                                ]}>
                                    {month.format(fmt)}
                                </span>
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

type YearTableProps = {
    years: YearRange
    selected?: YearRange
    isDisabled?: Converter<number, boolean | undefined>
    onPick?: ArgCallback<number>
}

const YearTable: FunctionalComponent<YearTableProps> = ({ years, selected, isDisabled, onPick }) => (
    <table class='ui-year-table w-full table-fixed border-collapse text-xs select-none'>
        <tbody>
            {Array.from({ length: 3 }, (_, row) => (
                <tr key={row}>
                    {Array.from({ length: 4 }, (_, col) => {
                        const year = years.start + row * 4 + col
                        const disabled = isDisabled?.(year)
                        const bound = selected?.start === year || selected?.end === year
                        return { year, disabled, bound }
                    }).map(({ year, disabled, bound }) => (
                        <td
                            key={year}
                            class={['relative h-17 p-0 text-center', disabled ? 'cursor-not-allowed' : 'cursor-pointer']}
                            onClick={() => !disabled && onPick?.(year)}
                        >
                            <span class={[
                                'mx-auto flex items-center justify-center w-15 h-9 rounded-full leading-9 text-center',
                                disabled ? 'bg-fill-light text-fg-placeholder'
                                    : bound ? 'bg-primary text-white' : 'hover:text-primary'
                            ]}>
                                {year}
                            </span>
                        </td>
                    ))}
                </tr>
            ))}
        </tbody>
    </table>
)

const NavButton: FunctionalComponent<{ onClick: NoArgCallback, icon: Component }> = ({ onClick, icon }) => (
    <button
        type='button'
        class='inline-flex items-center justify-center m-0 px-1.5 py-px border-0 outline-none bg-transparent text-fg-strong font-[inherit] text-xs leading-none cursor-pointer hover:text-primary focus-visible:text-primary'
        onClick={onClick}
    >
        <Icon class='rtl:-scale-x-100'>{h(icon)}</Icon>
    </button>
)

type DefaultCellProps = {
    date: Day
    selected?: DayRange
    today: boolean
    disabled?: boolean
}

const DefaultCell: FunctionalComponent<DefaultCellProps> = ({ date, selected, today, disabled }) => {
    const isStart = selected?.start.equals(date)
    const isEnd = selected?.end.equals(date)
    const isInRange = selected?.contains(date)
    return (
        <div class={[
            'relative flex items-center justify-center box-border h-7.5 py-0.75',
            (disabled || isInRange) && "before:content-[''] before:absolute before:inset-y-0 before:z-0",
            disabled
                ? 'before:inset-x-0 before:bg-fill-light'
                : [
                    isStart && !isEnd && 'before:inset-s-1.25 before:inset-e-0 before:rounded-s-2xl before:bg-line-extra-light',
                    isEnd && !isStart && 'before:inset-s-0 before:inset-e-1.25 before:rounded-e-2xl before:bg-line-extra-light',
                    ((isStart && isEnd) || (isInRange && !isStart && !isEnd)) && 'before:inset-x-0 before:bg-line-extra-light',
                ]
        ]}>
            <span class={[
                'relative z-1 block flex-none size-6 rounded-full leading-6 text-center',
                (isStart || isEnd) ? 'text-white bg-primary' : today && 'text-primary font-bold',
            ]}>
                {date.d}
            </span>
        </div>
    )
}

const monthTitleParts = (month: Month) => {
    const fmt = dateFmt({ year: 'numeric', month: 'long' })
    const parts = fmt.formatToParts(new Temporal.PlainDate(month.y, month.m, 1))
    const result: { view: 'year' | 'month', text: string }[] = []
    for (const { type, value } of parts) {
        const last = result.at(-1)
        if (type === 'year' || type === 'month') result.push({ view: type, text: value })
        else if (last && !/\s/.test(value)) last.text += value
    }
    return result
}

export type CalendarPanelProps = AttrProps & ModelValue<Day> & {
    weekStart: tt4b.WeekStart
    today: Day
    selected?: DayRange
    min?: Day
    max?: Day
    onHover?: ArgCallback<Day | undefined>
    onMonthChange?: ArgCallback<Month>
}

export const CalendarPanel = defineComponent<CalendarPanelProps>((props, { slots, attrs }) => {
    const view = ref<'date' | 'month' | 'year'>('date')
    const [month] = useShadow(() => props.modelValue.toMonth())
    watch(month, val => props.onMonthChange?.(val))
    const years = computed(() => {
        const start = Math.floor(month.value.y / 10) * 10
        return YearRange.of(start, start + 9)
    })
    const shiftByView = (forward: boolean) => {
        const step = view.value === 'year' ? 120 : 12
        month.value = month.value.addMonths(forward ? step : -step)
    }
    const pickYear = (year: number) => {
        month.value = Month.ofYm(year, month.value.m)
        view.value = 'month'
    }
    const pickMonth = (val: Month) => {
        month.value = val
        view.value = 'date'
    }
    const pickDate = (day: Day) => {
        if (!month.value.contains(day)) month.value = day.toMonth()
        props.onChange?.(day)
    }
    return () => (
        <div {...attrs} class='ui-calendar-panel box-border'>
            <div class='grid grid-cols-[1fr_auto_1fr] items-center h-7'>
                <div class='flex items-center justify-self-start'>
                    <NavButton onClick={() => shiftByView(false)} icon={DArrowLeft} />
                    <NavButton
                        v-show={view.value === 'date'}
                        onClick={() => month.value = month.value.prev()}
                        icon={ArrowLeft}
                    />
                </div>
                <div class='text-center text-fg text-base font-medium leading-5.5'>
                    {view.value === 'year'
                        ? <span class='px-1.25'>{years.value.format(dateFmt({ year: 'numeric' }))}</span>
                        : monthTitleParts(month.value)
                            .filter(part => view.value !== 'month' || part.view === 'year')
                            .map(p => (
                                <button
                                    key={p.view}
                                    type='button'
                                    class='m-0 px-1.25 border-0 outline-none bg-transparent text-fg font-[inherit] text-base font-medium leading-5.5 cursor-pointer hover:text-primary focus-visible:text-primary'
                                    onClick={() => view.value = p.view}
                                >
                                    {p.text}
                                </button>
                            ))
                    }
                </div>
                <div class='flex items-center justify-self-end'>
                    <NavButton
                        v-show={view.value === 'date'}
                        onClick={() => month.value = month.value.next()}
                        icon={ArrowRight}
                    />
                    <NavButton onClick={() => shiftByView(true)} icon={DArrowRight} />
                </div>
            </div>
            <DateTable
                v-show={view.value === 'date'}
                month={month.value}
                weekStart={props.weekStart}
                min={props.min}
                max={props.max}
                onPick={pickDate}
                onHover={props.onHover}
                v-slots={{
                    cell: slots.cell ?? (date => (
                        <DefaultCell
                            date={date}
                            selected={props.selected}
                            today={props.today.equals(date)}
                            disabled={isDisabled(date, props.min, props.max)}
                        />
                    ))
                }}
            />
            <MonthTable
                v-show={view.value === 'month'}
                year={month.value.y}
                selected={props.selected?.toMonth()}
                isDisabled={m => (props.min && props.min.toMonth() > m) || (props.max && props.max.toMonth() < m)}
                onPick={pickMonth}
            />
            <YearTable
                v-show={view.value === 'year'}
                years={years.value}
                selected={props.selected?.toYear()}
                isDisabled={y => (props.min && props.min.y > y) || (props.max && props.max.y < y)}
                onPick={pickYear}
            />
        </div>
    )
}, {
    props: ['modelValue', 'onChange', 'weekStart', 'today', 'selected', 'min', 'max', 'onHover', 'onMonthChange'],
})

type PickerInputProps = AttrProps & {
    name: string
    value?: string
    placeholder?: string
    size?: 'small' | 'default'
}

export const PickerInput: FunctionalComponent<PickerInputProps> = (
    { name, value, placeholder, size = 'default' },
    { attrs },
) => (
    <input
        {...attrs}
        name={name}
        class={[
            'min-w-0 m-0 p-0 border-0 outline-none bg-transparent font-[inherit] text-center appearance-none',
            'placeholder:text-fg-placeholder text-fg cursor-pointer',
            size === 'small' && 'h-5.5 text-xs leading-5.5',
            size === 'default' && 'h-7.5 text-sm leading-7.5',
        ]}
        readonly
        tabindex={-1}
        value={value}
        placeholder={placeholder}
    />
)
PickerInput.props = ['name', 'value', 'placeholder', 'size']