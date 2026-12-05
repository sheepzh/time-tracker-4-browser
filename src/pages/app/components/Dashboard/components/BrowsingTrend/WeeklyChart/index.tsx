import { listSiteStats } from '@api/sw/stat'
import { useDayOffset, useEcharts, useRemoteValue, useRequest } from '@hooks'
import { groupBy, sum } from '@util/array'
import DateIterator from '@util/date-iterator'
import type { StatDay } from '@util/day'
import { defineComponent } from 'vue'
import { isWeekend } from '../common'
import { WEEKLY_AVG_WIN, Wrapper, type WeeklyRow } from './Wrapper'

const DAYS_PER_WEEK = 7
const WEEKLY_SPAN = 26

const query = async (remote: boolean, today: StatDay, weekStart: tt4b.WeekStart): Promise<WeeklyRow[]> => {
    const thisWeekStart = today.weekStart(weekStart)
    const fetchStart = thisWeekStart.addDays(-(WEEKLY_SPAN + WEEKLY_AVG_WIN) * DAYS_PER_WEEK)
    const fetchRange = today.rangeTo(fetchStart)
    const items = await listSiteStats({ remote, date: fetchRange.toRangeStr(), mergeDate: true })
    const focusMap = groupBy(items, i => i.date, l => l[0]?.focus ?? 0)

    const weeks: Omit<WeeklyRow, 'average'>[] = []
    for (let s = fetchStart; ; s = s.addDays(DAYS_PER_WEEK)) {
        // Including this week data
        if (s > thisWeekStart) break
        const range = s.rangeTo(6)
        const [weekday, weekend] = [...DateIterator.of(range, d => d)].reduce<[number, number]>((sums, d) => {
            sums[isWeekend(d) ? 1 : 0] += focusMap[d.toString()] ?? 0
            return sums
        }, [0, 0])
        weeks.push({ range, weekday, weekend })
    }
    return weeks.map((week, idx, arr) => {
        const win = arr.slice(Math.max(0, idx - WEEKLY_AVG_WIN + 1), idx + 1)
        const average = sum(win.map(w => w.weekday + w.weekend)) / WEEKLY_AVG_WIN
        return { ...week, average }
    }).slice(-WEEKLY_SPAN - 1)
}

const WeeklyChart = defineComponent<{}>(() => {
    const remote = useRemoteValue()
    const { today, weekStart } = useDayOffset()
    const { data } = useRequest(() => query(remote.value, today.value, weekStart.value))
    const { elRef } = useEcharts(Wrapper, () => data.value ?? [])

    return () => <div ref={elRef} style={{ flex: 1, minHeight: 0 }} />
})

export default WeeklyChart