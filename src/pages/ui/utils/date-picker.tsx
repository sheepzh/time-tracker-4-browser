import { dateFmt, tWeekDays } from '@i18n'
import { rotate } from '@util/array'
import DateIterator from '@util/date-iterator'
import { Day, DayRange, Month, MonthRange, type YearRange } from '@util/day'
import type { FunctionalComponent } from 'vue'
import type { AttrProps } from './common'

const isDisabled = (day: Day, min?: Day, max?: Day) => (min && min > day) || (max && max < day)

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
    for (let ws = month.firstDay().weekStart(weekStart); ws < monthEnd; ws = ws.addDays(7)) {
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
                                (disabled || !month.contains(d) && 'text-fg-placeholder'),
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

export const MonthTable: FunctionalComponent<MonthTableProps> = ({ year, selected, isDisabled, onPick }) => {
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

export const YearTable: FunctionalComponent<YearTableProps> = ({ years, selected, isDisabled, onPick }) => (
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