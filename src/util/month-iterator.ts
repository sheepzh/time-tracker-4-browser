/**
 * Copyright (c) 2022-present Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { pad, type StatRange } from '@util/day'

/**
 * Iterate from the {@param start} to the {@param end}
 */
export default class MonthIterator implements IterableIterator<string> {
    #cursor: [number, number]
    #end: [number, number]
    #valid: boolean

    constructor(range: StatRange) {
        const { start, end } = range
        this.#cursor = [start.y, start.m]
        this.#end = [end.y, end.m]
        this.#valid = [...this.#cursor, ...this.#end].every(Number.isFinite)
    }

    next(): IteratorResult<string> {
        if (!this.#valid) return { done: true, value: undefined }
        const [year, month] = this.#cursor
        if (year > this.#end[0] || (year === this.#end[0] && month > this.#end[1])) {
            return { done: true, value: undefined }
        }
        const value = `${pad(year, 4)}${pad(month)}`
        this.#cursor = month === 12 ? [year + 1, 1] : [year, month + 1]
        return { done: false, value }
    }

    [Symbol.iterator](): this { return this }
}