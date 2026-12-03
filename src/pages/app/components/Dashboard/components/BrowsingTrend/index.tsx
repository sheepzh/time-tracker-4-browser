import { listSiteStats } from '@api/sw/stat'
import { durFmt, ptFmt, t } from '@app/locale'
import { useDayOffset, useEcharts, useRemoteValue, useRequest, useValues } from '@hooks'
import { Box, Flex } from '@pages/components'
import { trendColor } from '@pages/styles/variable'
import { groupBy, sum } from '@util/array'
import DateIterator from '@util/date-iterator'
import type { StatDay } from '@util/day'
import { ElRadioButton, ElRadioGroup } from 'element-plus'
import { createStringUnionGuard } from 'typescript-guard'
import { computed, defineComponent, ref, type FunctionalComponent } from 'vue'
import ChartTitle from '../../ChartTitle'
import Wrapper from '../Calendar/Wrapper'
import { DAILY_SPAN, WEEKLY_DAYS, type DayRow, type ViewMode } from './Wrapper'

const isMode = createStringUnionGuard<ViewMode>('daily', 'weekly')

const fetchRows = async (remote: boolean, today: StatDay): Promise<DayRow[]> => {
    const range = today.rangeTo(1 - WEEKLY_DAYS * 2)
    const items = await listSiteStats({ date: range.toRangeStr(), remote })
    const focusMap = groupBy(items, i => i.date, list => sum(list.map(e => e.focus)))
    return [...DateIterator.of(range)].map(date => ({ date, focus: focusMap[date] ?? 0 }))
}

const DeltaBadge: FunctionalComponent<{ delta: number }> = ({ delta }) => (
    <Flex
        inline align='center' gap={4}
        padding='0 8px'
        fontSize={12} fontWeight={600}
        color={`var(${trendColor(delta > 0)})`}
        bgColor='color-mix(in srgb, currentColor 12%, transparent)'
        lineHeight={18}
        style={{ borderRadius: '50vh' }}
    >
        <span>{delta > 0 ? '' : ''}</span>
        <span>{ptFmt(1).format(delta)}</span>
        <Box inline color="text-secondary" fontWeight={400} textTransform="lowercase">
            {t(msg => msg.calendar.range.priorDays, { n: DAILY_SPAN })}
        </Box>
    </Flex>
)

const RANG_FMT = durFmt({ style: 'long' })

const BrowsingTrend = defineComponent<{}>(() => {
    const remote = useRemoteValue()
    const { today, weekStart } = useDayOffset()
    const mode = ref<ViewMode>('daily')
    const { data: rows } = useRequest(() => fetchRows(remote.value, today.value), { deps: [remote, today] })
    const option = useValues({ rows, mode, weekStart })
    const { elRef } = useEcharts(Wrapper, option)
    const delta = computed(() => {
        if (mode.value !== 'daily') return undefined
        const items = rows.value ?? []
        const current = sum(items.slice(-DAILY_SPAN).map(r => r.focus))
        const prior = sum(items.slice(-DAILY_SPAN * 2, -DAILY_SPAN).map(r => r.focus))
        return prior > 0 ? (current - prior) / prior : 0
    })

    return () => (
        <Flex height='100%' column gap={6}>
            <Flex align='center' justify='space-between' gap={8} wrap>
                <Flex align='center' gap={8}>
                    <ChartTitle
                        remote={remote.value}
                        text={t(msg => msg.dashboard.browsing.title)}
                    />
                    {mode.value === 'daily' && delta.value && <DeltaBadge delta={delta.value} />}
                </Flex>
                <ElRadioGroup
                    size='small'
                    style={{ flexShrink: 0 }}
                    modelValue={mode.value}
                    onChange={v => isMode(v) && (mode.value = v)}
                >
                    <ElRadioButton value='daily'>{RANG_FMT.format({ days: DAILY_SPAN })}</ElRadioButton>
                    <ElRadioButton value='weekly'>{RANG_FMT.format({ months: 6 })}</ElRadioButton>
                </ElRadioGroup>
            </Flex>
            <div ref={elRef} style={{ flex: 1, minHeight: 0 }} />
        </Flex>
    )
})

export default BrowsingTrend