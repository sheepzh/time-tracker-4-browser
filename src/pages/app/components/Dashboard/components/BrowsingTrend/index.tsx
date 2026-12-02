import { listSiteStats } from '@api/sw/stat'
import { useDayOffset, useEcharts, useRemoteValue } from '@hooks'
import { Flex } from '@pages/components'
import { groupBy, sum } from '@util/array'
import DateIterator from '@util/date-iterator'
import type { StatDay } from '@util/day'
import { defineComponent, ref } from 'vue'
import Wrapper, { WEEKLY_DAYS, type DayRow, type ViewMode } from './Wrapper'

const fetchRows = async (remote: boolean, today: StatDay): Promise<DayRow[]> => {
    const range = today.rangeTo(-WEEKLY_DAYS * 2)
    const items = await listSiteStats({ date: range.toRangeStr(), remote })
    const focusMap = groupBy(items, i => i.date, list => sum(list.map(e => e.focus)))
    return [...DateIterator.of(range)].map(date => ({ date, focus: focusMap[date] ?? 0 }))
}

const BrowsingTrend = defineComponent<{}>(() => {
    const remote = useRemoteValue()
    const { today, weekStart } = useDayOffset()
    const mode = ref<ViewMode>('daily')
    const { elRef: _1, wrapper, data } = useEcharts(Wrapper, async () => {
        const rows = await fetchRows(remote.value, today.value)
        return { rows, mode: mode.value, weekStart: weekStart.value }
    }, { deps: [remote, today, weekStart] })
    return () => (
        <Flex>
            {/* todo */}
        </Flex>
    )
})

export default BrowsingTrend