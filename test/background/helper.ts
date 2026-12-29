import { Day } from '@util/day'

export const dayOf = (y: number, m: number, d: number) => Day.ofLabel(new Date(y, m - 1, d))

export function resultOf(day: Day, orderNum: number, milliseconds: number): tt4b.period.Result {
    return { ...day.toPeriodKey(orderNum), milliseconds }
}