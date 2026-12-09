import { trySendMsg2Runtime } from '@api/sw/common'

export default class TimelineCollector {
    private startTime: number | null = null

    /**
     * Bind page visibility and focus events
     */
    init() {
        // NOTE: PDF files on Edge was hosted by builtin extension. Can't be tracked here
        // to fix it via background way later
        const onStateChange = () => {
            if (!document.hidden && document.hasFocus()) {
                this.startTime ??= Date.now()
            } else {
                this.#collect()
            }
        }

        document.addEventListener('visibilitychange', onStateChange)
        window.addEventListener('focus', onStateChange)
        window.addEventListener('bluR', onStateChange)
        window.addEventListener('beforeunload', () => this.#collect())

        if (document.readyState === 'complete') {
            onStateChange()
        } else {
            window.addEventListener('load', onStateChange)
        }
    }

    /**
     * End current session and generate event
     */
    #collect(): void {
        if (!this.startTime) return
        const url = document?.location?.href
        if (!url) return

        trySendMsg2Runtime('timeline.tick', { start: this.startTime, end: Date.now(), url })

        this.startTime = null
    }
}
