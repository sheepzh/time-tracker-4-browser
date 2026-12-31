import { CountdownState } from '@cs/limit/countdown/state'
import type { VisitData } from '@cs/limit/types'

function createRule(overrides: Partial<tt4b.limit.Item>): tt4b.limit.Item {
    return {
        id: 1,
        name: 'rule',
        cond: ['example.com'],
        enabled: true,
        locked: false,
        allowDelay: false,
        waste: 0,
        visit: 0,
        delayCount: 0,
        weeklyWaste: 0,
        weeklyVisit: 0,
        weeklyDelayCount: 0,
        ...overrides,
    }
}

describe('content-script/limit/countdown/state mediaOnly', () => {
    test('uses focus time for normal rules and media time for mediaOnly rules', () => {
        let mills = 0
        let mediaMills = 0
        const visit: VisitData = {
            get mills() { return mills },
            get mediaMills() { return mediaMills },
            delayCount: 0,
            onChange: () => { },
        }

        const state = new CountdownState({ countdown: true, delayDuration: 5 }, visit)
        state.rules = [
            createRule({ id: 1, name: 'normal', time: 100, visitTime: 60 }),
            createRule({ id: 2, name: 'media', time: 100, visitTime: 60, mediaOnly: true }),
        ]

        mills = 10_000
        mediaMills = 3_000
        state.syncActiveTime()

        const data = state.data
        expect(data).toBeTruthy()

        const normal = data!.all.find(r => r.ruleName === 'normal')!
        const media = data!.all.find(r => r.ruleName === 'media')!

        expect(normal.items.find(i => i.dimension === 'daily')?.remaining).toBe(90_000)
        expect(normal.items.find(i => i.dimension === 'visit')?.remaining).toBe(50_000)
        expect(media.items.find(i => i.dimension === 'daily')?.remaining).toBe(97_000)
        expect(media.items.find(i => i.dimension === 'visit')?.remaining).toBe(57_000)
    })
})
