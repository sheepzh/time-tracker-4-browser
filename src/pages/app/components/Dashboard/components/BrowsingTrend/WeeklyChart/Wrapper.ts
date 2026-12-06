import { t } from '@app/locale'
import { getTooltipParam, tooltipFlexLine } from '@app/util/echarts'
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
                    const fstLine = tooltipFlexLine(
                        `<span><b>${fmtDur(row.weekday + row.weekend)}</b></span>`,
                        `<span>${row.range.format(TOOLTIP_DATE_FMT)}</span>`
                    )
                    const secLine = tooltipFlexLine(
                        `<span>${fmtDur(row.weekday)}</span>`,
                        `<span>${t(msg => msg.dashboard.browsing.weekdays)}</span>`
                    )
                    const trdLine = tooltipFlexLine(
                        `<span>${fmtDur(row.weekend)}</span>`,
                        `<span>${t(msg => msg.dashboard.browsing.weekends)}</span>`
                    )
                    const fthLine = tooltipFlexLine(
                        `<span>${fmtDur(row.average)}</span>`,
                        `<span>${averageLabel}</span>`
                    )
                    return [fstLine, secLine, trdLine, fthLine].join('')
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