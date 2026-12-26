export const pad = (n: number, len = 2) => n.toString().padStart(len, '0')

export const MILL_PER_SECOND = 1000
export const MILL_PER_MINUTE = MILL_PER_SECOND * 60
export const MILL_PER_HOUR = MILL_PER_MINUTE * 60

export class Day {
    private constructor(readonly y: number, readonly m: number, readonly d: number) { }

    static ofLabel(label: Date): Day {
        return new Day(label.getFullYear(), label.getMonth() + 1, label.getDate())
    }

    static ofYmd(y: number, m: number, d: number) {
        return new Day(y, m, d)
    }

    static ofPeriod(key: tt4b.period.Key): Day {
        return new Day(key.year, key.month, key.date)
    }

    static of(instant: Date, offset: number): Day {
        const ts = instant.getTime()
        const shifted = new Date(
            instant.getFullYear(), instant.getMonth(), instant.getDate(),
            instant.getHours(), instant.getMinutes() - offset,
        )
        const guess = Day.ofLabel(shifted)
        if (guess.startTime(offset) > ts) return guess.prev()
        if (guess.next().startTime(offset) <= ts) return guess.next()
        return guess
    }

    static today(offset: number): Day {
        return Day.of(new Date(), offset)
    }

    static parse(label: string | undefined): Day | undefined {
        if (!label || !/^\d{8}$/.test(label)) return undefined
        return new Day(
            Number(label.substring(0, 4)),
            Number(label.substring(4, 6)),
            Number(label.substring(6, 8)),
        )
    }

    startTime(offset: number): number {
        return new Date(this.y, this.m - 1, this.d, 0, offset).getTime()
    }

    prev(): Day {
        return this.addDays(-1)
    }

    next(): Day {
        return this.addDays(1)
    }

    addDays(day: number): Day {
        return Day.ofLabel(new Date(this.y, this.m - 1, this.d + day))
    }

    weekStart(weekStart: tt4b.WeekStart): Day {
        return this.addDays(-((this.weekday() - weekStart + 7) % 7))
    }

    weekday(): tt4b.WeekStart {
        // 0 means Sunday when using getDay()
        return (this.toLabel().getDay() || 7) as tt4b.WeekStart
    }

    toLabel(): Date {
        return new Date(this.y, this.m - 1, this.d)
    }

    toDate(): Temporal.PlainDate {
        return new Temporal.PlainDate(this.y, this.m, this.d)
    }

    toMonth(): Month {
        return Month.ofYm(this.y, this.m)
    }

    toString(): string {
        return `${pad(this.y, 4)}${pad(this.m)}${pad(this.d)}`
    }

    toPeriodKey(order: number): tt4b.period.Key {
        return { year: this.y, month: this.m, date: this.d, order }
    }

    equals(other: Day): boolean {
        return this.y === other.y && this.m === other.m && this.d === other.d
    }

    valueOf(): number {
        return Date.UTC(this.y, this.m - 1, this.d)
    }

    /**
     * @returns days count inclusive this and the end
     */
    daysTo(end: Day): number {
        const delta = end.valueOf() - this.valueOf()
        return delta < 0 ? 0 : delta / MILL_PER_HOUR / 24 + 1
    }

    rangeTo(end: Day | number): DayRange {
        return DayRange.of(this, typeof end === 'number' ? this.addDays(end) : end)
    }

    format(fmt: Intl.DateTimeFormat) {
        return fmt.format(this.toDate())
    }
}

export const BIRTHDAY = Day.ofLabel(new Date(2021, 2, 3))

export class DayRange {
    private constructor(readonly start: Day, readonly end: Day) { }

    static of(start: Day, end: Day) {
        return start > end ? new DayRange(end, start) : new DayRange(start, end)
    }

    static parse(startStr: string | undefined, endStr: string | undefined): DayRange | undefined {
        const start = Day.parse(startStr)
        const end = Day.parse(endStr)
        return start && end && this.of(start, end)
    }

    toRangeStr(): [start: string, end: string] {
        return [this.start.toString(), this.end.toString()]
    }

    /**
     * @returns days count inclusive these two bounds
     */
    days(): number {
        return this.start.daysTo(this.end)
    }

    shift(days: number): DayRange {
        return this.start.addDays(days).rangeTo(this.end.addDays(days))
    }

    contains(day: Day): boolean {
        return this.start <= day && this.end >= day
    }

    format(fmt: Intl.DateTimeFormat): string {
        return fmt.formatRange(this.start.toDate(), this.end.toDate())
    }

    toLabels(): [Date, Date] {
        return [this.start.toLabel(), this.end.toLabel()]
    }

    toMonth(): MonthRange {
        return MonthRange.of(this.start.toMonth(), this.end.toMonth())
    }

    toYear(): YearRange {
        return YearRange.of(this.start.y, this.end.y)
    }
}

export class DayMap<T> implements Iterable<[Day, T]> {
    private inner = new Map<number, { value: T, day: Day }>()

    set(day: Day, value: T) {
        this.inner.set(day.valueOf(), { value, day })
    }

    get(day: Day): T | undefined {
        return this.inner.get(day.valueOf())?.value
    }

    get size(): number {
        return this.inner.size
    }

    [Symbol.iterator](): IterableIterator<[Day, T]> {
        return this.inner.values().map(({ day, value }) => [day, value])
    }
}

export const splitDays = (start: number, end: number, offset: number): DayMap<number> => {
    const res = new DayMap<number>()
    while (start < end) {
        const day = Day.of(new Date(start), offset)
        const newStart = Math.min(end, day.next().startTime(offset))
        if (newStart <= start) {
            res.set(day, end - start)
            break
        }
        res.set(day, newStart - start)
        start = newStart
    }
    return res
}

export class Month {
    private constructor(readonly y: number, readonly m: number) { }

    static ofYm(y: number, m: number) {
        return new Month(y, m)
    }

    prev(): Month {
        return this.addMonths(-1)
    }

    next(): Month {
        return this.addMonths(1)
    }

    addMonths(delta: number) {
        const ym = new Temporal.PlainYearMonth(this.y, this.m).add({ months: delta })
        return new Month(ym.year, ym.month)
    }

    firstDay(): Day {
        return Day.ofYmd(this.y, this.m, 1)
    }

    lastDay(): Day {
        return Day.ofLabel(new Date(this.y, this.m, 0))
    }

    contains(day: Day) {
        return this.y === day.y && this.m === day.m
    }

    format(fmt: Intl.DateTimeFormat) {
        return fmt.format(new Temporal.PlainDate(this.y, this.m, 1))
    }

    valueOf(): number {
        return this.y << 4 | this.m
    }

    equals(another: Month): boolean {
        return this.valueOf() === another.valueOf()
    }

    toString(): string {
        return `${pad(this.y, 4)}${pad(this.m, 2)}`
    }
}

export class MonthRange {
    private constructor(readonly start: Month, readonly end: Month) { }

    static of(start: Month, end: Month) {
        return start > end ? new MonthRange(end, start) : new MonthRange(start, end)
    }
}

export class YearRange {
    private constructor(readonly start: number, readonly end: number) { }

    static of(start: number, end: number) {
        return new YearRange(start, end)
    }

    format(fmt: Intl.DateTimeFormat): string {
        return fmt.formatRange(new Temporal.PlainDate(this.start, 1, 1), new Temporal.PlainDate(this.end, 1, 1))
    }
}