import db from "@db/period-database"
import { mockStorage } from "../../__mock__/storage"
import { dayOf, resultOf } from '../helper'

describe('period-database', () => {
    beforeAll(mockStorage)

    beforeEach(async () => chrome.storage.local.clear())

    test('get empty, accumulate and get by date', async () => {
        const day = dayOf(2021, 6, 7)
        const prev = day.prev()

        expect((await db.get(day.toString()))).toEqual({})

        const toAdd: tt4b.period.Result[] = [
            resultOf(day, 0, 56999),
            resultOf(day, 1, 2),
            resultOf(prev, 95, 2)
        ]
        await db.accumulate(toAdd)
        await db.accumulate([
            resultOf(day, 1, 20)
        ])
        const data = await db.get(day.toString())
        expect(data).toEqual({ 0: 56999, 1: 22 })
        const yesterdayData = await db.get(prev.toString())
        expect(yesterdayData).toEqual({ 95: 2 })
    })

    test('getBatch', async () => {
        const day = dayOf(2021, 6, 7)
        const prev = day.prev()
        const toAdd: tt4b.period.Result[] = [
            resultOf(day, 0, 56999),
            resultOf(day, 1, 2),
            resultOf(prev, 95, 2)
        ]
        await db.accumulate(toAdd)

        let list = await db.getBatch(['20210607', '20210606'])
        expect(list.length).toEqual(3)
        let all = await db.getAll()
        expect(all).toEqual(toAdd)
    })
})
