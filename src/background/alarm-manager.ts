import { clearAlarm, createAlarm, getAlarm, onAlarm } from "@api/chrome/alarm"
import { getRuntimeId } from "@api/chrome/runtime"
import { MILL_PER_SECOND } from "@util/day"

type _AlarmConfig = {
    handler: _Handler,
    interval?: number,
    when?: () => Awaitable<number | null>,
}

type _Handler = (alarm: ChromeAlarm) => Awaitable<void>

const ALARM_PREFIX = 'timer-alarm-' + getRuntimeId() + '-'
const ALARM_PREFIX_LENGTH = ALARM_PREFIX.length

const getInnerName = (outerName: string) => ALARM_PREFIX + outerName
const getOuterName = (innerName: string) => innerName.substring(ALARM_PREFIX_LENGTH)

/**
 * Minimum delay before an alarm is re-scheduled after it fired.
 *
 * Guards against hot loops: if `when()` returns a timestamp that is not in the future
 * (e.g. because of a DST transition or a clock change), `chrome.alarms.create()` would
 * fire the alarm immediately, which re-schedules it again, and so on.
 */
const MIN_RESCHEDULE_DELAY = MILL_PER_SECOND

const calcNextTs = async (config: _AlarmConfig): Promise<number | null> => {
    const { interval, when } = config
    if (interval) return Date.now() + interval
    if (when) {
        const next = await when()
        return next === null ? null : Math.max(next, Date.now() + MIN_RESCHEDULE_DELAY)
    }
    return Date.now() + MIN_RESCHEDULE_DELAY
}

/**
 * The manager of alarms
 *
 * @since 1.4.6
 */
class AlarmManager {
    private alarms: Record<string, _AlarmConfig> = {}
    /**
     * Alarms which fired before their handlers were registered.
     *
     * The browser alarms outlive the background page, and can be the reason why it starts.
     */
    private missed: Record<string, ChromeAlarm> = {}

    constructor() {
        this.init()
    }

    private init() {
        onAlarm(async alarm => {
            const name = alarm.name
            if (!name.startsWith(ALARM_PREFIX)) {
                // Unknown alarm
                return
            }
            const outerName = getOuterName(name)
            const config = this.alarms[outerName]
            if (!config) {
                this.missed[outerName] = alarm
                return
            }
            await this.handle(alarm, config)
        })
    }

    private async handle(alarm: ChromeAlarm, config: _AlarmConfig): Promise<void> {
        const { name } = alarm
        try {
            await config.handler(alarm)
        } catch (e) {
            console.info("Failed to handle alarm event", e)
        } finally {
            // Clear this one
            await clearAlarm(name)
            const nextTs = await calcNextTs(config)
            nextTs && await createAlarm(name, nextTs)
        }
    }

    /**
     * Handle the alarm which fired before the config was registered
     *
     * @returns true if there is such an alarm
     */
    private handleMissed(outerName: string, config: _AlarmConfig): boolean {
        const alarm = this.missed[outerName]
        if (!alarm) return false
        delete this.missed[outerName]
        void this.handle(alarm, config)
        return true
    }

    /**
     * Set a alarm to do sth with interval
     *
     * If the browser alarm is left by the previous background page, keep its time
     *
     * @param interval mills
     */
    async setInterval(outerName: string, interval: number, handler: _Handler): Promise<void> {
        if (!interval || !handler) {
            return
        }
        const config: _AlarmConfig = { handler, interval }
        if (this.alarms[outerName]) {
            // Existed, only update the config
            this.alarms[outerName] = config
            return
        }
        // Initialize config
        this.alarms[outerName] = config
        if (this.handleMissed(outerName, config)) return
        const innerName = getInnerName(outerName)
        if (await getAlarm(innerName)) return
        // Create new one alarm
        await createAlarm(innerName, Date.now() + interval)
    }

    /**
     * Set a alarm to do sth if the time arrives
     */
    async setWhen(outerName: string, when: () => Awaitable<number | null>, handler: _Handler): Promise<void> {
        if (!when || !handler) {
            return
        }
        const config: _AlarmConfig = { handler, when }
        if (this.alarms[outerName]) {
            // Existed, only update the config
            this.alarms[outerName] = config
            return
        }
        // Initialize config
        this.alarms[outerName] = config
        if (this.handleMissed(outerName, config)) return
        // Create new one alarm
        const next = await calcNextTs(config)
        next && await createAlarm(getInnerName(outerName), next)
    }

    /**
     * Remove a interval
     */
    async remove(outerName: string): Promise<void> {
        delete this.alarms[outerName]
        delete this.missed[outerName]
        await clearAlarm(getInnerName(outerName))
    }
}

export default new AlarmManager()