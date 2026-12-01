import { getVersion } from "@api/chrome/runtime"
import db from "@db/stat-database"
import { cvtOption2Locale } from "@i18n"
import { getToday } from '@service/components/calendar'
import type { StatDay, StatRange } from '@util/day'
import optionHolder from "../components/option-holder"
import BrowserNotifier from "./browser/notifier"
import CallbackNotifier from "./callback/notifier"
import type { NotificationData, NotificationRequest, Notifier } from "./types"

const DATE_RANGE_CALCULATORS: Record<NotificationRequest['cycle'], Converter<StatDay, StatRange>> = {
    daily: today => today.prev().rangeTo(0),
    weekly: today => today.prev().rangeTo(-6),
}

class Processor {
    private notifiers: {
        [method in tt4b.notification.Method]: Notifier
    }

    constructor() {
        this.notifiers = {
            browser: new BrowserNotifier(),
            callback: new CallbackNotifier(),
        }
    }

    async doSend(): Promise<string | undefined> {
        const option = await optionHolder.get()
        const {
            notificationCycle: cycle, notificationMethod: method,
            notificationEndpoint: endpoint, notificationAuthToken: authToken,
        } = option
        if (cycle === 'none') return undefined

        const notifier = this.notifiers[method]
        const req: NotificationRequest = { cycle, method, endpoint, authToken }
        const locale = cvtOption2Locale(option.locale)
        const data = await this.buildData(req, locale)

        try {
            return await notifier.send(req, data)
        } catch (e) {
            console.error("Error to send notification", e)
            return e instanceof Error ? e.message : String(e)
        }
    }

    private async buildData(req: NotificationRequest, locale: tt4b.Locale): Promise<NotificationData> {
        const today = await getToday()
        const date = DATE_RANGE_CALCULATORS[req.cycle](today)

        // Query rows
        const rows = await db.select({ date: date.toRangeStr() })

        // Calculate summary
        let totalFocus = 0
        let totalVisit = 0
        const uniqueHosts = new Set<string>()

        rows.forEach(row => {
            totalFocus += row.focus
            totalVisit += row.time
            uniqueHosts.add(row.host)
        })

        return {
            cycle: req.cycle,
            meta: {
                locale,
                version: getVersion(),
                ts: Date.now(),
            },
            summary: {
                focus: totalFocus,
                visit: totalVisit,
                siteCount: uniqueHosts.size,
                dateStart: date.start.toString(),
                dateEnd: date.end.toString(),
            },
            row: rows,
        }
    }
}

export default new Processor()
