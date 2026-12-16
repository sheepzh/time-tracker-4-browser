import { listSiteStats } from '@api/sw/stat'
import { t } from '@app/locale'
import { trendColor } from '@app/util/echarts'
import { useDayOffset, useEcharts, useRemoteValue, useRequest } from '@hooks'
import { ptFmt } from '@i18n'
import { groupBy, sum } from '@util/array'
import DateIterator from '@util/date-iterator'
import type { StatDay } from '@util/day'
import { computed, defineComponent, Teleport } from 'vue'
import { DELTA_SLOT } from '../common'
import { DAILY_AVE_WIN, Wrapper, type DailyRow } from './Wrapper'

export const DAILY_SPAN = 30

const query = async (remote: boolean, today: StatDay) => {
    const range = today.rangeTo(1 - DAILY_SPAN * 2)
    const items = await listSiteStats({ date: range.toRangeStr(), remote })
    const focusMap = groupBy(items, i => i.date, l => sum(l.map(e => e.focus)))
    const values = [...DateIterator.of(range, d => d)].map(date => ({ date, focus: focusMap[date.toString()] ?? 0 }))
    const rows = values.map((val, idx, arr) => {
        const win = arr.slice(Math.max(0, idx - DAILY_AVE_WIN + 1), idx + 1)
        const average = sum(win.map(item => item.focus)) / DAILY_AVE_WIN
        return { ...val, average } satisfies DailyRow
    }).splice(-DAILY_SPAN)
    const current = sum(values.splice(-DAILY_SPAN).map(row => row.focus))
    const prior = sum(values.slice(-DAILY_SPAN * 2).map(row => row.focus))
    return { rows, delta: prior > 0 ? (current - prior) / prior : undefined }
}

const DailyChart = defineComponent<{}>(() => {
    const remote = useRemoteValue()
    const { today } = useDayOffset()
    const { data, loading } = useRequest(() => query(remote.value, today.value))
    const delta = computed(() => data.value?.delta)
    const rows = computed(() => data.value?.rows ?? [])
    const { elRef } = useEcharts(Wrapper, rows)

    return () => <>
        <div ref={elRef} v-loading={loading.value} class='flex-1 min-h-0' />
        {!!delta.value && <Teleport defer to={`#${DELTA_SLOT}`}>
            <div
                class={[
                    'inline-flex items-center gap-1 px-2 text-xs font-semibold leading-4.5 rounded-[50vh]',
                    'bg-[color-mixin(in srgb, currentColor 12%, transparent)]',
                ]}
                color={`var(${trendColor(delta.value > 0)})`}
            >
                <span>{delta.value > 0 ? '▲' : '▼'}</span>
                <span>{ptFmt(2).format(delta.value)}</span>
                <div class='inline-block text-fg-weak font-normal lowercase'>
                    {t(msg => msg.calendar.range.priorDays, { n: DAILY_SPAN })}
                </div>
            </div>
        </Teleport>}
    </>
})

export default DailyChart