import audible from '@cs/audible'
import locationWatcher from '@cs/location-watcher'
import type LimitState from './manager/state'

const INTERVAL = 500
// Ignore abnormal gaps (e.g. after system sleep) while tolerating background tab throttling
const MAX_TICK_MS = 10_000

/**
 * Tracks tab audible playback time for media-only limit rules.
 * Runs once per top-level document because tab.audible is tab-scoped.
 */
export default class MediaLimitTracker {
    #start: number = Date.now()
    #enabled = false

    constructor(private readonly onTick: (ev: tt4b.core.Event) => Awaitable<void>) { }

    init(state: LimitState) {
        const shouldTrack = () => this.#enabled && !locationWatcher.isWhite && !state.paused && audible.on

        const tick = () => {
            const now = Date.now()
            const start = this.#start
            this.#start = now
            const diff = now - start
            if (diff <= 0 || diff > MAX_TICK_MS) return

            const event: tt4b.core.Event = {
                start,
                end: now,
                ignoreTabCheck: true,
                host: locationWatcher.host,
            }
            void this.onTick(event)
        }

        let wasTracking = shouldTrack()
        const reconcile = () => {
            const tracking = shouldTrack()
            if (tracking === wasTracking) return
            if (tracking) {
                // Reset baseline so silence before playback starts is not counted
                this.#start = Date.now()
            } else {
                tick()
            }
            wasTracking = tracking
        }

        audible.onChange(reconcile)
        state.onChange(reconcile)
        locationWatcher.onCurrChange(() => {
            this.#start = Date.now()
            wasTracking = shouldTrack()
        })

        setInterval(() => {
            if (shouldTrack()) tick()
            else this.#start = Date.now()
        }, INTERVAL)
    }

    setEnabled(enabled: boolean) {
        if (this.#enabled === enabled) return
        this.#enabled = enabled
        this.#start = Date.now()
    }
}
