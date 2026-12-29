/**
 * Copyright (c) 2023-present Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import type { Day, DayRange } from '@util/day'

/**
 * Iterate from the {@param start} to the {@param end}
 */
export default class DateIterator<T> implements IterableIterator<T> {
    private constructor(private start: Day, private end: Day, private converter: (date: Day) => T) { }

    static of(range: DayRange): DateIterator<string>
    static of<T>(range: DayRange, converter: Converter<Day, T>): DateIterator<T>
    static of(range: DayRange, converter?: Converter<Day, any>): IterableIterator<any> {
        return new DateIterator(range.start, range.end, converter ?? (d => d.toString()))
    }

    next(): IteratorResult<T> {
        if (this.start > this.end) {
            return { done: true, value: undefined }
        }
        const value = this.converter(this.start)
        this.start = this.start.next()
        return { done: false, value }
    }

    [Symbol.iterator](): this { return this }
}