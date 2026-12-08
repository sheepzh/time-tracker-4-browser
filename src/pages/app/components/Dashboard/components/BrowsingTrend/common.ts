import { t } from '@app/locale'
import { getAxisPointColor, getAxisSplitColor, getSeriesPalette } from '@app/util/echarts'
import { dateFmt } from '@i18n'
import { getSecondaryTextColor } from '@pages/styles/variable'
import { fmtDur } from '@pages/util/time'
import { MILL_PER_HOUR, type StatDay } from '@util/day'
import type {
    BarSeriesOption, ComposeOption, GridComponentOption, LegendComponentOption, LineSeriesOption,
    TooltipComponentOption, YAxisComponentOption,
} from 'echarts'
import type { AxisBaseOption } from 'echarts/types/src/coord/axisCommonTypes.js'
import type { LabelCommonOption } from 'echarts/types/src/util/types.js'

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

export const axisLabelBase = (): LabelCommonOption => ({
    color: getSecondaryTextColor(),
    fontSize: 11,
})

export const tooltipBase = (): TooltipComponentOption => ({
    trigger: 'axis',
    borderWidth: 0,
    axisPointer: {
        type: 'shadow',
        shadowStyle: { color: getAxisPointColor() },
    }
})

export const axisBase = (): Pick<AxisBaseOption, 'axisTick' | 'axisLine'> => ({
    axisTick: { show: false },
    axisLine: { show: false },
})

export const base = (): Pick<EcOption, 'grid' | 'legend'> => ({
    grid: { left: 0, right: 4, top: 15, bottom: 50 },
    legend: {
        bottom: 0,
        left: 'center',
        itemWidth: 8,
        itemHeight: 8,
        itemGap: 16,
        textStyle: { color: getSecondaryTextColor(), fontSize: 12 },
    }
})

export const yAxis = (maxMills: number): YAxisComponentOption => {
    const hours = Math.max(1, maxMills / MILL_PER_HOUR)
    const step = [1, 2, 5, 10, 20, 50, 100, 200].find(hour => hour >= hours / 2) ?? Math.ceil(hours / 2)
    return {
        ...axisBase(),
        type: 'value',
        min: 0,
        max: Math.ceil(hours / step) * step * MILL_PER_HOUR,
        interval: step * MILL_PER_HOUR,
        axisLabel: {
            ...axisLabelBase(),
            formatter: val => fmtDur(val, { format: 'hour', fraction: 0 }),
        },
        splitLine: {
            lineStyle: { color: getAxisSplitColor() },
        }
    }
}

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
    itemStyle: { color, borderRadius: 2, borderWidth: 0 },
})