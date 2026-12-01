import { StatDay } from '@util/day'
import { after, compare } from '@util/period'

test('test1', () => {
    const day = StatDay.ofLabel(new Date())
    const key1 = day.toPeriodKey(0)
    const key2 = day.toPeriodKey(1)

    expect(compare(key1, key2) < 0).toBeTruthy()
    expect(compare(key1, key1) === 0).toBeTruthy()
})

test('test2', () => {
    const a: tt4b.period.Key = { year: 2020, month: 4, date: 20, order: 15 }
    const b = after(a, 4)
    expect(b).toEqual({ year: 2020, month: 4, date: 20, order: 19 })
    expect(compare(a, b) < 0).toBeTruthy()
})
