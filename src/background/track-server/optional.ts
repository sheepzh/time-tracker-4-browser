import { sendMsg2Tab } from '@api/chrome/tab'
import optionHolder from '@service/components/option-holder'
import { addLimitMediaTime } from '@service/limit-service'
import { splitStatDays } from '@util/day'
import FIFOCache from '@util/fifo-cache'
import { extractHostname } from '@util/pattern'
import badgeManager from '../badge-manager'
import { addMediaTime, addRunTime } from '../service/item-service'
import { sendLimitedMessage } from './normal'

const RUN_TIME_END_CACHE = new FIFOCache<number>(100)

export async function handleRunTime(event: tt4b.core.Event): Promise<void> {
    const { start, end, host } = event
    if (!host || !start || !end) return
    const realStart = Math.max(RUN_TIME_END_CACHE.get(host) ?? 0, start)
    const { dayStart } = await optionHolder.get()
    const byDate = splitStatDays(realStart, end, dayStart)
    if (!byDate.size) return
    await addRunTime(host, byDate)
    RUN_TIME_END_CACHE.set(host, Math.max(end, realStart))
}

const MEDIA_TIME_END_CACHE = new FIFOCache<number>(100)

export async function handleMediaTime(event: tt4b.core.Event): Promise<void> {
    const { start, end, host } = event
    if (!host || !start || !end) return
    const realStart = Math.max(MEDIA_TIME_END_CACHE.get(host) ?? 0, start)
    const { dayStart } = await optionHolder.get()
    const byDate = splitStatDays(realStart, end, dayStart)
    if (!byDate.size) return
    await addMediaTime(host, byDate)
    MEDIA_TIME_END_CACHE.set(host, Math.max(end, realStart))
}

export async function handleLimitMediaTime(event: tt4b.core.Event, tab: ChromeTab | undefined): Promise<void> {
    const url = tab?.url
    const { start, end } = event
    if (!url || !start || !end || start >= end) return

    const { protocol, host } = extractHostname(url)
    const { countLocalFiles } = await optionHolder.get()
    if (protocol === 'file' && !countLocalFiles) return

    const { limited, reminder } = await addLimitMediaTime(host, url, start, end)
    limited.length && void sendLimitedMessage(limited)
    reminder?.items?.length && tab.id && void sendMsg2Tab(tab.id, 'limitReminder', reminder)
    // Refresh only if this tab currently owns the toolbar badge
    void badgeManager.refreshTab(tab.id)
}