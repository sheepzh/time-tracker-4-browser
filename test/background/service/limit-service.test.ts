import db from '@db/limit-database'
import { rstest } from '@rstest/core'
import { MILL_PER_SECOND } from '@util/day'
import { mockStorage } from '../../__mock__/storage'

const option = { dayStart: 0, weekStart: 1, limitDelayDuration: 5 }

rstest.mock('@bg/service/components/option-holder', () => ({ default: { get: async () => option } }))
rstest.mock('@bg/service/site-service/holder', () => ({ default: { isWhitelist: async () => false } }))
rstest.mock('@api/chrome/tab', () => ({ broadcast2Tabs: async () => undefined }))

const HOST = 'www.example.com'
const URL = `https://${HOST}/`
// Saturday
const SATURDAY = new Date(2026, 0, 10, 12)
const MONDAY = new Date(2026, 0, 12, 12)
// Index 0 means Monday
const WORKDAYS = [0, 1, 2, 3, 4]

const addRule = (rule: Partial<tt4b.limit.Rule>) => db.add({
    name: 'workdays', cond: [HOST], time: 0, enabled: true, allowDelay: true, locked: false,
    weekdays: WORKDAYS, ...rule,
})

describe('limit-service with effective days', () => {
    beforeAll(() => mockStorage())

    beforeEach(async () => {
        await chrome.storage.local.clear()
        rstest.useFakeTimers({ toFake: ['Date'] })
    })

    afterEach(() => { rstest.useRealTimers() })

    test('visits are only counted and limited on effective days', async () => {
        const { incLimitVisit, selectLimit } = await import('@bg/service/limit-service')
        const id = await addRule({ count: 1, weeklyCount: 10 })

        rstest.setSystemTime(SATURDAY)
        for (let i = 0; i < 3; i++) {
            expect(await incLimitVisit(HOST, URL)).toEqual([])
        }
        expect((await selectLimit({ id }))[0]).toMatchObject({ visit: 0, weeklyVisit: 0 })

        rstest.setSystemTime(MONDAY)
        expect(await incLimitVisit(HOST, URL)).toEqual([])
        expect((await incLimitVisit(HOST, URL)).map(item => item.id)).toEqual([id])
        expect((await selectLimit({ id }))[0]).toMatchObject({ visit: 2, weeklyVisit: 2 })
    })

    test('only rules in effect today are delayed', async () => {
        const { delayLimit, selectLimit } = await import('@bg/service/limit-service')
        rstest.setSystemTime(SATURDAY)
        const workdays = await addRule({ weekly: 10 })
        const everyday = await addRule({ weekly: 10, weekdays: undefined })
        const waste = 20 * MILL_PER_SECOND
        await db.updateWaste('20260109', { [workdays]: waste, [everyday]: waste })

        await delayLimit(URL)

        expect((await selectLimit({ id: everyday }))[0]?.delayCount).toBe(1)
        expect((await selectLimit({ id: workdays }))[0]?.delayCount).toBe(0)
    })
})
