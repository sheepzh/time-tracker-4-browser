import { MILL_PER_SECOND, StatDay } from '@util/day'
import { BaseIDBStorage, iterateCursor, req2Promise, type Index, type IndexResult, type Key } from './common/indexed-storage'

type TimelineCondition = {
    host?: string
    /**
     * Start time in milliseconds, inclusive
     */
    start?: number
}

const KEEP_RANGE_DAYS = 366

// If two tick with the same host is near 1 sec, then merge them to one
const MERGE_THRESHOLD = MILL_PER_SECOND

const nextMidnight = (ts: number) => StatDay.ofLabel(new Date(ts)).next().toLabel().getTime()

const canMerge = (exist: tt4b.timeline.Tick, tick: tt4b.timeline.Tick) => {
    const { start: existStart, duration: existDur, host: existHost } = exist
    const { start, duration, host } = tick
    const mergedEnd = Math.max(existStart + existDur, start + duration)
    return existHost === host
        && start >= existStart && start <= existStart + MERGE_THRESHOLD
        && mergedEnd <= nextMidnight(existStart)
}

const isConflict = (item: tt4b.timeline.Tick, tick: tt4b.timeline.Tick) => {
    const { start: itemStart, duration: itemDuration } = item
    const { start } = tick
    return itemStart <= start && start < itemStart + itemDuration
}

type IndexCoverage = {
    host?: boolean
    start?: boolean
}

class CleanThrottle {
    private lastDate?: StatDay

    tryClean(doClean: () => void): void {
        const today = StatDay.ofLabel(new Date())
        if (this.lastDate?.equals(today)) return
        this.lastDate = today
        doClean()
    }
}

class TimelineDatabase extends BaseIDBStorage<tt4b.timeline.Tick> {
    indexes: Index<tt4b.timeline.Tick>[] = [
        'host', 'start',
    ]
    key: Key<tt4b.timeline.Tick> | Key<tt4b.timeline.Tick>[] = ['host', 'start']
    table = 'timeline' as const
    private cleanThrottle = new CleanThrottle()

    batchSave(ticks: tt4b.timeline.Tick[]): Promise<void> {
        return this.withStore(async store => {
            const index = this.assertIndex(store, 'host')
            const hosts = Array.from(new Set(ticks.map(tick => tick.host)))

            // Fetch existing records for all hosts
            const existByHost = new Map<string, tt4b.timeline.Tick[]>()
            await Promise.all(hosts.map(async host => {
                const req = index.getAll(IDBKeyRange.only(host))
                const exist = await req2Promise<tt4b.timeline.Tick[]>(req)
                exist && existByHost.set(host, exist)
            }))

            const toSave: tt4b.timeline.Tick[] = []
            const toDelete: tt4b.timeline.Tick[] = []
            ticks.forEach(tick => {
                const existForHost = existByHost.get(tick.host) ?? []

                // Check if there's any conflict
                const anyConflict = existForHost.some(exist => isConflict(exist, tick))
                if (anyConflict) return

                // Find a record that can be merged
                const mergeTarget = existForHost.find(exist => canMerge(exist, tick))
                if (mergeTarget) {
                    toDelete.push(mergeTarget)
                    const { host, start, duration } = tick
                    const newStart = Math.min(mergeTarget.start, start)
                    const newEnd = Math.max(mergeTarget.start + mergeTarget.duration, start + duration)
                    const newDuration = newEnd - newStart
                    toSave.push({ host, start: newStart, duration: newDuration })
                } else {
                    // No conflict and no merge, save the new tick
                    toSave.push(tick)
                }
            })
            toDelete.forEach(tick => store.delete([tick.host, tick.start]))
            toSave.forEach(tick => store.put(tick))
        }, 'readwrite')
    }

    async select(cond?: TimelineCondition): Promise<tt4b.timeline.Tick[]> {
        const rows = await this.withStore(async store => {
            const { cursorReq, coverage = {} } = this.#judgeIndex(store, cond)
            const rows = await iterateCursor<tt4b.timeline.Tick>(cursorReq)
            const { start: cs, host: ch } = cond ?? {}
            return rows.filter(tick => {
                const { host, start } = tick
                if (cs && !coverage.start && start < cs) return false
                if (ch && !coverage.host && host !== ch) return false
                return true
            })
        }, 'readonly')

        // Cleanup outdated ticks periodically
        this.cleanThrottle.tryClean(() => this.withStore(store => {
            const index = this.assertIndex(store, 'start')
            const cutoff = StatDay.ofLabel(new Date()).addDays(-KEEP_RANGE_DAYS).startTime(0)
            const req = index.openCursor(IDBKeyRange.upperBound(cutoff, true))
            iterateCursor(req, cursor => { cursor.delete() })
        }, 'readwrite').catch(e => console.error('Failed to cleanup outdated ticks', e)))
        return rows
    }

    #judgeIndex(store: IDBObjectStore, cond?: TimelineCondition): IndexResult<IndexCoverage> {
        const { host, start } = cond ?? {}
        if (host) {
            return {
                cursorReq: this.assertIndexCursor(store, 'host', IDBKeyRange.only(host)),
                coverage: { host: true },
            }
        } else if (start !== undefined && start > 0) {
            return {
                cursorReq: this.assertIndexCursor(store, 'start', IDBKeyRange.lowerBound(start, false)),
                coverage: { start: true },
            }
        } else {
            return { cursorReq: store.openCursor() }
        }
    }
}

const timelineDatabase = new TimelineDatabase()

export default timelineDatabase