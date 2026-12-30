/**
 * The background page can be stopped and started again at any time, e.g. the event page of Firefox.
 * The browser alarms survive, but everything in memory is lost.
 */
import { rstest } from '@rstest/core'
import { MILL_PER_MINUTE } from '@util/day'

const INTERVAL_MIN = 180
// Not at a full minute, since browsers fire alarms slightly late
const START_AT = new Date(2026, 0, 10, 12, 1, 30)

const syncData = rstest.fn(async () => undefined)
const doSend = rstest.fn(async () => undefined)
const option = {
    autoBackUp: true, backupType: 'gist', autoBackUpInterval: INTERVAL_MIN,
    notificationCycle: 'daily', notificationOffset: 13 * 60,
}

rstest.mock('@bg/service/backup/processor', () => ({ default: { syncData } }))
rstest.mock('@bg/service/notification/processor', () => ({ default: { doSend } }))
rstest.mock('@bg/service/components/option-holder', () => ({
    default: { get: async () => option, addChangeListener: () => { } },
}))

type Alarm = { name: string, scheduledTime: number }

/**
 * A browser which keeps the alarms, and starts the background page to deliver them
 */
class Browser {
    alarms = new Map<string, number>()
    listeners: ((alarm: Alarm) => unknown)[] = []

    constructor() {
        Object.assign(chrome, {
            alarms: {
                onAlarm: { addListener: (l: (alarm: Alarm) => unknown) => void this.listeners.push(l) },
                create: async (name: string, { when }: { when: number }) => void this.alarms.set(name, when),
                clear: async (name: string) => this.alarms.delete(name),
                get: async (name: string) => {
                    const scheduledTime = this.alarms.get(name)
                    return scheduledTime ? { name, scheduledTime } : undefined
                },
            },
        })
    }

    async startPage() {
        this.listeners = []
        rstest.resetModules()
        const { initScheduler } = await import('@bg/scheduler')
        return initScheduler
    }

    stopPage() {
        this.listeners = []
    }

    /**
     * Fire the alarms which are due. A stopped page is started by the first one, and gets
     * the event before its asynchronous initialization has finished.
     */
    async fireDue() {
        for (const [name, scheduledTime] of [...this.alarms]) {
            if (scheduledTime > Date.now()) continue
            this.alarms.delete(name)
            const init = this.listeners.length ? undefined : await this.startPage()
            const ready = init?.()
            this.listeners.forEach(l => l({ name, scheduledTime }))
            await ready
            await rstest.advanceTimersByTimeAsync(0)
        }
    }

    async pass(minutes: number, afterEach?: () => void) {
        for (let i = 0; i < minutes; i++) {
            await rstest.advanceTimersByTimeAsync(MILL_PER_MINUTE)
            await this.fireDue()
            afterEach?.()
        }
    }
}

describe('scheduler after the background page restarts', () => {
    let browser: Browser

    beforeEach(async () => {
        rstest.useFakeTimers({})
        rstest.setSystemTime(START_AT)
        syncData.mockClear()
        doSend.mockClear()
        browser = new Browser()
        await (await browser.startPage())()
    })

    afterEach(() => void rstest.useRealTimers())

    test('page keeps running', async () => {
        await browser.pass(INTERVAL_MIN * 3 + 1)
        expect(syncData).toHaveBeenCalledTimes(3)
        expect(doSend).toHaveBeenCalledTimes(1)
    })

    test('page is started by the alarms', async () => {
        await browser.pass(INTERVAL_MIN * 3 + 1, () => browser.stopPage())
        expect(syncData).toHaveBeenCalledTimes(3)
        expect(doSend).toHaveBeenCalledTimes(1)
    })

    test('page was restarted before the alarm fires, without delaying it', async () => {
        await browser.pass(INTERVAL_MIN - 10)
        await (await browser.startPage())()
        await browser.pass(11)
        expect(syncData).toHaveBeenCalledTimes(1)
    })
})
