/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { listPeriods } from "@api/sw/period"
import { listSiteStats } from "@api/sw/stat"
import { dateFmt, durFmt, t, tNum } from "@app/locale"
import { useDayOffset, useRequest } from "@hooks"
import type { DashboardMessage } from '@i18n/message/app/dashboard'
import { Box } from '@pages/components'
import { indicatorColor } from '@pages/styles/variable'
import { Scrollbar } from '@pages/ui'
import { getStartOfDay } from "@pages/util/time"
import { groupBy, sum } from '@util/array'
import { MILL_PER_HOUR, MILL_PER_MINUTE, StatDay } from '@util/day'
import { ElDivider, ElTooltip } from "element-plus"
import { computed, defineComponent, type FunctionalComponent } from "vue"

type _Value = {
    statDays: number
    sites: number
    visits: number
    browsingTime: number
    mostActive: number | undefined
    busiestDay: { date: string, browsingTime: number } | undefined
}

const CLK_FMT = dateFmt({ hour: '2-digit', minute: '2-digit' })
const MONTH_DAY_FMT = dateFmt({ year: 'numeric', month: 'short', day: 'numeric' })

const fmtHrMin = <T,>(
    mills: number,
    format: (fmt: Intl.DurationFormat, opt: { hours: number, minutes: number }) => T,
) => {
    const hours = Math.floor(mills / MILL_PER_HOUR)
    const minutes = Math.floor((mills - hours * MILL_PER_HOUR) / MILL_PER_MINUTE)
    const fmt = durFmt({ hours: hours ? 'short' : undefined, minutes: 'short' })
    return format(fmt, { hours, minutes })
}

function calcMostActive(rows: tt4b.period.Row[]) {
    const map = groupBy(rows,
        ({ startTime }) => startTime - getStartOfDay(startTime),
        list => sum(list.map(e => e.milliseconds))
    )
    const maxOffsetStr = Object.entries(map).toSorted((a, b) => b[1] - a[1])[0]?.[0]
    if (maxOffsetStr === undefined) return undefined
    return Math.floor(Number.parseInt(maxOffsetStr) / MILL_PER_HOUR)
}

const calcBusiestDay = (rows: tt4b.stat.SiteRow[]): _Value['busiestDay'] => {
    const map = groupBy(rows, ({ date }) => date, list => sum(list.map(e => e.focus)))
    const [date, browsingTime] = Object.entries(map).toSorted((a, b) => b[1] - a[1])[0] ?? []
    return date && browsingTime ? { date, browsingTime } : undefined
}

async function query(today: StatDay): Promise<_Value> {
    const allData = await listSiteStats()
    const hosts = new Set(allData.map(d => d.siteKey.host))
    const [visits, browsingTime] = allData.reduce(([v, f], { focus, time }) => [v + time, f + focus], [0, 0])
    const periods = await listPeriods({ size: 8 })
    const firstDate = allData.map(a => a.date).toSorted((a, b) => a.localeCompare(b))[0]
    const statDays = StatDay.parse(firstDate)?.daysTo(today) ?? 0
    return {
        sites: hosts.size, visits, browsingTime, statDays,
        mostActive: calcMostActive(periods),
        busiestDay: calcBusiestDay(allData),
    }
}

type MetricRowProps = {
    label: keyof DashboardMessage['indicator']
    value?: string | number
}
const MetricRow: FunctionalComponent<MetricRowProps> = ({ label, value }, { slots }) => (
    <div class='flex justify-between items-center gap-3 w-full'>
        <div class='text-wrap text-sm text-fg text-start'>
            {t(msg => msg.dashboard.indicator[label])}
        </div>
        <div class='text-sm font-bold text-fg text-wrap text-end'>
            {typeof value === 'number' ? tNum(value) : value ?? slots.default?.()}
        </div>
    </div>
)

const TotalPart: FunctionalComponent<Intl.DurationFormatPart> = ({ unit, type, value }) => {
    if (type === 'literal') return null
    if (type === 'unit') return (
        <Box inline color='text-regular' marginInline="0.16em" fontSize="0.47em" fontWeight={700}>
            {value}
        </Box>
    )
    const color = `var(${indicatorColor(unit === 'hour' ? 1 : 2)})`
    return <span style={{ color }}>{value}</span>
}

const BusiestDay: FunctionalComponent<{ value?: _Value['busiestDay'] }> = ({ value }) => {
    const day = StatDay.parse(value?.date)
    if (!day || !value) return undefined
    const dur = fmtHrMin(value.browsingTime, (f, input) => f.format(input))
    return <>
        <ElTooltip placement='top' content={dur}>
            <Box inline color='text-primary' fontWeight={700} style={{ marginInlineStart: '.35em' }}>
                {MONTH_DAY_FMT.format(day.toDate())}
            </Box>
        </ElTooltip>
    </>
}

const _default = defineComponent(() => {
    const { today } = useDayOffset()
    const { data } = useRequest(() => query(today.value))
    const totalParts = computed(() => fmtHrMin(data.value?.browsingTime ?? 0, (f, input) => f.formatToParts(input)))
    const dailyAverage = computed(() => {
        const { statDays, browsingTime } = data.value ?? {}
        const avg = statDays && browsingTime ? browsingTime / statDays : 0
        return fmtHrMin(avg, (f, input) => f.format(input))
    })
    const mostActive = computed(() => {
        const start = data.value?.mostActive
        if (start === undefined) return '-'
        return CLK_FMT.formatRange(new Date(2000, 0, 1, start), new Date(2000, 0, 1, start + 2))
    })

    return () => (
        <Scrollbar class='h-full'>
            <div class='flex flex-col w-full h-full gap-1 items-center sm:items-start'>
                <div class='text-xs font-bold text-fg uppercase tracking-wider'>
                    {t(msg => msg.dashboard.indicator.totalBrowsing)}
                </div>
                <div class='text-4xl font-bold mt-1.5 tabular-nums'>
                    {totalParts.value.map((p, i) => <TotalPart key={i} {...p} />)}
                </div>
                <ElDivider style={{ margin: '14px 0 16px' }} />
                <div class='flex flex-col w-full flex-1 justify-around'>
                    <MetricRow label='busiestDay'>
                        <BusiestDay value={data.value?.busiestDay} />
                    </MetricRow>
                    <MetricRow label='dailyAverage' value={dailyAverage.value} />
                    <MetricRow label='siteVisited' value={data.value?.sites ?? 0} />
                    <MetricRow label='pageVisits' value={data.value?.visits ?? 0} />
                    <MetricRow label='mostActive' value={mostActive.value} />
                </div>
            </div>
        </Scrollbar>
    )
})

export default _default
