import { t } from '@app/locale'
import { getAxisPointColor, getSeriesPalette, legendBase } from '@app/util/echarts'
import { dateFmt } from '@i18n'
import { type StatDay } from '@util/day'
import type {
    BarSeriesOption, ComposeOption, GridComponentOption, LegendComponentOption, LineSeriesOption,
    TooltipComponentOption
} from 'echarts'

export const DELTA_SLOT = 'browsing-trend-delta'

export type EcOption = ComposeOption<
    | BarSeriesOption
    | LineSeriesOption
    | GridComponentOption
    | TooltipComponentOption
    | LegendComponentOption
>

export const TOOLTIP_DATE_FMT = dateFmt({ month: 'short', day: 'numeric' })

export const isWeekend = (date: StatDay) => date.weekday() >= 6

export const tooltipBase = (): TooltipComponentOption => ({
    trigger: 'axis',
    borderWidth: 0,
    axisPointer: {
        type: 'shadow',
        shadowStyle: { color: getAxisPointColor() },
    }
})

export const base = (): Pick<EcOption, 'grid' | 'legend'> => ({
    grid: { left: 0, right: 4, top: 15, bottom: 50 },
    legend: { ...legendBase(), bottom: 0 },
})

export const series = (weekdays: number[], weekends: number[], avg: number[], avgLabel: string) => {
    const palette = getSeriesPalette()
    const avgColor = palette[2]
    return [
        bar(weekdays, t(msg => msg.dashboard.browsing.weekdays), palette[0]),
        bar(weekends, t(msg => msg.dashboard.browsing.weekends), palette[3]),
        {
            name: avgLabel,
            type: 'line',
            smooth: .3,
            showSymbol: false,
            z: 10,
            lineStyle: { width: 2, color: avgColor },
            itemStyle: { color: avgColor },
            data: avg,
        } satisfies LineSeriesOption,
    ]
}


const bar = (data: number[], name: string, color?: string): BarSeriesOption => ({
    type: 'bar', stack: 'total',
    name, data,
    barMaxWidth: 18,
    barWidth: '92%',
    itemStyle: { color, borderRadius: 2 },
})