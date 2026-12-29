import { trySendMsg2Runtime } from '@api/sw/common'
import locationWatcher from '@cs/location-watcher'
import NormalTracker from "@cs/tracker/normal"
import { MILL_PER_SECOND } from "@util/day"
import { calcRealLimit, meetLimit } from '@util/limit'
import DelayCoordinator from '../manager/delay-coordinator'
import LimitState from '../manager/state'
import type { LimitReason, Processor, SharedOption, VisitData } from '../types'

class VisitProcessor implements Processor, VisitData {
    #mills: number = 0
    #mediaMills: number = 0
    #rules: tt4b.limit.Rule[] = []
    #tracker: NormalTracker
    #delayCount: number = 0
    #listeners: ArgCallback<number>[] = []
    #lastUrl: string
    #onRulesChange?: ArgCallback<tt4b.limit.Rule[]>

    get mills() {
        return this.#mills
    }

    get mediaMills() {
        return this.#mediaMills
    }

    get delayCount() {
        return this.#delayCount
    }

    constructor(
        private readonly state: LimitState,
        private readonly delayCoord: DelayCoordinator,
        private readonly option: SharedOption,
        onRulesChange?: ArgCallback<tt4b.limit.Rule[]>,
    ) {
        this.#onRulesChange = onRulesChange
        this.#lastUrl = locationWatcher.url
        this.#tracker = new NormalTracker({
            onReport: data => this.handleTracker(data),
        })
        locationWatcher.onCurrChange(() => {
            const newUrl = locationWatcher.url
            if (this.#lastUrl === newUrl) return
            this.#lastUrl = newUrl
            // Reset focus/media time and delay count when url changes
            this.#mills = 0
            this.#mediaMills = 0
            this.#delayCount = 0
            this.#notify()
        })
        locationWatcher.onCurrChange(() => void this.reset())
    }

    onChange(listener: ArgCallback<number>) {
        this.#listeners.push(listener)
        listener(this.#mills)
    }

    #notify() {
        this.#listeners.forEach(l => l(this.#mills))
    }

    private hasLimited(rule: tt4b.limit.Rule, usedMills: number): boolean {
        const { visitTime, allowDelay } = rule
        if (!visitTime) return false
        const delay = {
            count: this.#delayCount,
            duration: this.option.delayDuration,
            allow: allowDelay,
        }
        return meetLimit(calcRealLimit(visitTime * MILL_PER_SECOND, delay), usedMills)
    }

    private evaluate(mediaOnly: boolean, usedMills: number) {
        if (locationWatcher.isWhite) return
        this.#notify()
        const reasons: LimitReason[] = []
        this.#rules.forEach(rule => {
            if (!!rule.mediaOnly !== mediaOnly) return
            if (!this.hasLimited(rule, usedMills)) return
            const { id, cond, allowDelay } = rule
            reasons.push({
                id,
                cond,
                type: 'VISIT',
                allowDelay,
                delayCount: this.#delayCount,
                mediaOnly: rule.mediaOnly,
            })
        })
        this.state.add(...reasons)
    }

    private handleTracker({ start, end }: tt4b.core.Event) {
        this.#mills += end - start
        this.evaluate(false, this.#mills)
    }

    handleMediaTracker({ start, end }: tt4b.core.Event) {
        this.#mediaMills += end - start
        this.evaluate(true, this.#mediaMills)
    }

    async init(): Promise<void> {
        this.#tracker.init(this.state)
        this.delayCoord.register(() => {
            this.#delayCount++
            this.state.removeByType('VISIT')
        }, 'VISIT')

        await this.reset()
    }

    async reset() {
        this.#rules = []
        this.state.removeByType('VISIT')
        if (!locationWatcher.isWhite) {
            this.#rules = await trySendMsg2Runtime('limit.list', { effective: true, url: locationWatcher.url }) ?? []
        }
        this.#onRulesChange?.(this.#rules)
    }
}

export default VisitProcessor
