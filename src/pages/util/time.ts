import { dateFmt, fmtDuration, tWeekDays, unitFmt } from '@i18n'
import { rotate } from '@util/array'
import { Day, DayRange, MILL_PER_HOUR, MILL_PER_MINUTE, MILL_PER_SECOND } from '@util/day'

type DurFormatOption = {
    format?: tt4b.ui.TimeFormat | 'auto'
    hideUnit?: boolean
    fraction?: number
}

type UnitConfig = [conversion: number, fraction: number, unit: Parameters<typeof unitFmt>[0]]
const UNIT_MAP: Record<Exclude<tt4b.ui.TimeFormat, 'default'>, UnitConfig> = {
    second: [MILL_PER_SECOND, 0, "second"],
    minute: [MILL_PER_MINUTE, 1, "minute"],
    hour: [MILL_PER_HOUR, 2, "hour"],
}

export function fmtDur(milliseconds: number | undefined | null, option?: DurFormatOption): string {
    if (typeof milliseconds !== 'number' || Number.isNaN(milliseconds) || !Number.isFinite(milliseconds)) {
        return "-"
    }
    let { format = 'default', hideUnit, fraction } = option ?? {}
    if (format === 'default') return fmtDuration(milliseconds)
    if (format === 'auto') {
        if (milliseconds < MILL_PER_MINUTE) format = 'second'
        else if (milliseconds < MILL_PER_HOUR) format = 'minute'
        else format = 'hour'
    }
    const [conversion, defaultFraction, unit] = UNIT_MAP[format]
    const val = milliseconds / conversion
    fraction ??= defaultFraction
    return hideUnit ? val.toFixed(fraction) : unitFmt(unit, fraction).format(val)
}

type DateLike = string | Date | Day | number | Temporal.PlainDate

function parseDateLike(like: DateLike | undefined): Exclude<DateLike, Day | string> | undefined {
    if (typeof like === 'string') return Day.parse(like)?.toDate()
    if (like instanceof Day) return like.toDate()
    return like
}

export function cvt2LocaleDate(startOrRange?: DayRange | DateLike, endLike?: DateLike): string {
    if (!startOrRange) return '-'
    const [start, end] = startOrRange instanceof DayRange
        ? [parseDateLike(startOrRange.start), parseDateLike(startOrRange.end)]
        : [parseDateLike(startOrRange), parseDateLike(endLike)]
    if (!start) return '-'
    const fmt = dateFmt()
    return end ? fmt.formatRange(start, end) : fmt.format(start)
}

export function getWeekDays(weekStart: tt4b.WeekStart) {
    const weekDays = tWeekDays().reverse()
    rotate(weekDays, weekStart - 1)
    return weekDays
}

/**
 * Get the start time of this day
 *
 * @param target the specific time
 * @returns the start of this day, in milliseconds
 *
 * @since 1.0.0
 */
export function getStartOfDay(target: Date | number): number {
    const date = new Date(target)
    date.setHours(0, 0, 0, 0)
    return date.getTime()
}
