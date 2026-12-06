import { t } from '@app/locale'
import { getTooltipParam, tooltipFlexLine } from '@app/util/echarts'
import { EchartsWrapper } from '@hooks'
import { dateFmt } from '@i18n'
import { fmtDur } from '@pages/util/time'
import type { StatDay } from '@util/day'
import { axisBase, axisLabelBase, base, isWeekend, series, TOOLTIP_DATE_FMT, tooltipBase, yAxis, type EcOption } from '../common'

export const DAILY_AVE_WIN = 7

export type DailyRow = {
    date: StatDay
    focus: number
    average: number
}
export class Wrapper extends EchartsWrapper<DailyRow[], EcOption> {
    protected override generateOption(rows: DailyRow[]): Awaitable<EcOption> {
        const [weekdays, weekends] = rows.reduce<[number[], number[]]>((prev, { date, focus }) => {
            const [weekday, weekend] = isWeekend(date) ? [0, focus] : [focus, 0]
            prev[0].push(weekday)
            prev[1].push(weekend)
            return prev
        }, [[], []])

        const averages = rows.map(r => r.average)
        const averageLabel = t(msg => msg.dashboard.browsing.averageDaily, { n: DAILY_AVE_WIN })

        const axisFmt = dateFmt({ month: '2-digit', day: '2-digit' })

        return {
            tooltip: {
                ...tooltipBase(),
                formatter: params => {
                    const idx = getTooltipParam(params)?.dataIndex
                    const row = rows[idx ?? -1]
                    if (!row) return ''
                    const fstLine = tooltipFlexLine(
                        `<span><b>${fmtDur(row.focus)}</b></span>`,
                        `<span>${TOOLTIP_DATE_FMT.format(row.date.toDate())}</span>`
                    )
                    const secLine = tooltipFlexLine(
                        `<span>${fmtDur(row.average)}</span>`,
                        `<span>${averageLabel}</span>`
                    )
                    return [fstLine, secLine].join('')
                }
            },
            ...base(),
            xAxis: {
                ...axisBase(),
                type: 'category',
                data: rows.map(r => axisFmt.format(r.date.toDate())),
                axisLabel: { ...axisLabelBase(), margin: 8, hideOverlap: true },
            },
            yAxis: yAxis(Math.max(0, ...rows.map(r => r.focus))),
            series: series(weekdays, weekends, averages, averageLabel)
        }
    }

}