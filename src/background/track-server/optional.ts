import optionHolder from '@service/components/option-holder'
import { splitStatDays } from '@util/day'
import FIFOCache from '@util/fifo-cache'
import { addMediaTime, addRunTime } from '../service/item-service'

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