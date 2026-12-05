import { t } from '@app/locale'
import { getTooltipParam } from '@app/util/echarts'
import { EchartsWrapper } from '@hooks'
import { dateFmt } from '@i18n'
import { fmtDur } from '@pages/util/time'
import type { StatRange } from '@util/day'
import { axisBase, axisLabelBase, base, series, TOOLTIP_DATE_FMT, tooltipBase, yAxis, type EcOption } from '../common'

export const WEEKLY_AVG_WIN = 4

export type WeeklyRow = {
    range: StatRange
    weekday: number
    weekend: number
    average: number
}

const MONTH_FMT = dateFmt({ month: 'short' })

export class Wrapper extends EchartsWrapper<WeeklyRow[], EcOption> {
    protected override generateOption(rows: WeeklyRow[]): Awaitable<EcOption> {
        const weekdays = rows.map(r => r.weekday)
        const weekends = rows.map(r => r.weekend)
        const averages = rows.map(r => r.average)
        const averageLabel = t(msg => msg.dashboard.browsing.averageWeekly, { n: WEEKLY_AVG_WIN })
        const xAxisData = rows.map((row, idx) => {
            const start = row.range.start
            const prevStart = rows[idx - 1]?.range.start
            return prevStart?.m !== start.m ? MONTH_FMT.format(start.toDate()) : ''
        })
        const totalMax = Math.max(0, ...rows.map(({ weekday, weekend }) => weekday + weekend))
        return {
            ...base(),
            tooltip: {
                ...tooltipBase(),
                formatter: params => {
                    const idx = getTooltipParam(params)?.dataIndex
                    const row = rows[idx ?? -1]
                    if (!row) return ''
                    return `
                        <div>${row.range.format(TOOLTIP_DATE_FMT)}</div>
                        <div><b>${fmtDur(row.weekday + row.weekend)}</b></div>
                        <div>${t(msg => msg.dashboard.browsing.weekdays)}&ensp;${fmtDur(row.weekday)}</div>
                        <div>${t(msg => msg.dashboard.browsing.weekends)}&ensp;${fmtDur(row.weekend)}</div>
                    `
                }
            },
            xAxis: {
                ...axisBase(),
                type: 'category',
                data: xAxisData,
                axisLabel: { ...axisLabelBase(), margin: 8, interval: 0 },
            },
            yAxis: yAxis(totalMax),
            series: series(weekdays, weekends, averages, averageLabel)
        }
    }
}