export const pad = (n: number, len = 2) => n.toString().padStart(len, '0')

export const MILL_PER_SECOND = 1000
export const MILL_PER_MINUTE = MILL_PER_SECOND * 60
export const MILL_PER_HOUR = MILL_PER_MINUTE * 60

export class StatDay {
    private constructor(readonly y: number, readonly m: number, readonly d: number) { }

    static ofLabel(label: Date): StatDay {
        return new StatDay(label.getFullYear(), label.getMonth() + 1, label.getDate())
    }

    static ofPeriod(key: tt4b.period.Key): StatDay {
        return new StatDay(key.year, key.month, key.date)
    }

    static of(instant: Date, offset: number): StatDay {
        const ts = instant.getTime()
        const shifted = new Date(
            instant.getFullYear(), instant.getMonth(), instant.getDate(),
            instant.getHours(), instant.getMinutes() - offset,
        )
        const guess = StatDay.ofLabel(shifted)
        if (guess.startTime(offset) > ts) return guess.prev()
        if (guess.next().startTime(offset) <= ts) return guess.next()
        return guess
    }

    static today(offset: number): StatDay {
        return StatDay.of(new Date(), offset)
    }

    static parse(label: string | undefined): StatDay | undefined {
        if (!label || !/^\d{8}$/.test(label)) return undefined
        return new StatDay(
            Number(label.substring(0, 4)),
            Number(label.substring(4, 6)),
            Number(label.substring(6, 8)),
        )
    }

    startTime(offset: number): number {
        return new Date(this.y, this.m - 1, this.d, 0, offset).getTime()
    }

    prev(): StatDay {
        return this.addDays(-1)
    }

    next(): StatDay {
        return this.addDays(1)
    }

    addDays(day: number): StatDay {
        return StatDay.ofLabel(new Date(this.y, this.m - 1, this.d + day))
    }

    monthStart(): StatDay {
        return StatDay.ofLabel(new Date(this.y, this.m - 1, 1))
    }

    monthEnd(): StatDay {
        return StatDay.ofLabel(new Date(this.y, this.m, 0))
    }

    weekStart(weekStart: tt4b.WeekStart): StatDay {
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

    toString(): string {
        return `${pad(this.y, 4)}${pad(this.m)}${pad(this.d)}`
    }

    toPeriodKey(order: number): tt4b.period.Key {
        return { year: this.y, month: this.m, date: this.d, order }
    }

    equals(other: StatDay): boolean {
        return this.y === other.y && this.m === other.m && this.d === other.d
    }

    valueOf(): number {
        return Date.UTC(this.y, this.m - 1, this.d)
    }

    /**
     * @returns days count inclusive this and the end
     */
    daysTo(end: StatDay): number {
        const delta = end.valueOf() - this.valueOf()
        return delta < 0 ? 0 : delta / MILL_PER_HOUR / 24 + 1
    }

    rangeTo(end: StatDay | number): StatRange {
        return StatRange.of(this, typeof end === 'number' ? this.addDays(end) : end)
    }

    format(fmt: Intl.DateTimeFormat) {
        return fmt.format(this.toDate())
    }
}

export const BIRTHDAY = StatDay.ofLabel(new Date(2021, 2, 3))

export class StatRange {
    private constructor(readonly start: StatDay, readonly end: StatDay) { }

    static of(start: StatDay, end: StatDay) {
        return start > end ? new StatRange(end, start) : new StatRange(start, end)
    }

    static parse(startStr: string | undefined, endStr: string | undefined): StatRange | undefined {
        const start = StatDay.parse(startStr)
        const end = StatDay.parse(endStr)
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

    shift(days: number): StatRange {
        return this.start.addDays(days).rangeTo(this.end.addDays(days))
    }

    format(fmt: Intl.DateTimeFormat): string {
        return fmt.formatRange(this.start.toDate(), this.end.toDate())
    }

    toLabels(): [Date, Date] {
        return [this.start.toLabel(), this.end.toLabel()]
    }
}

export class StatMap<T> implements Iterable<[StatDay, T]> {
    private inner = new Map<number, { value: T, day: StatDay }>()

    set(day: StatDay, value: T) {
        this.inner.set(day.valueOf(), { value, day })
    }

    get(day: StatDay): T | undefined {
        return this.inner.get(day.valueOf())?.value
    }

    get size(): number {
        return this.inner.size
    }

    [Symbol.iterator](): IterableIterator<[StatDay, T]> {
        return this.inner.values().map(({ day, value }) => [day, value])
    }
}

export const splitStatDays = (start: number, end: number, offset: number): StatMap<number> => {
    const res = new StatMap<number>()
    while (start < end) {
        const day = StatDay.of(new Date(start), offset)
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