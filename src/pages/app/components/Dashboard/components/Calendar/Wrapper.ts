/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { dateFmt, unitFmt } from '@app/locale'
import { getTooltipValue, isCalendarValue, type CalendarValue } from '@app/util/echarts'
import { EchartsWrapper } from "@hooks"
import { getCssVariable, getSecondaryTextColor } from '@pages/styles/variable'
import { fmtDur, getWeekDays } from '@pages/util/time'
import DateIterator from '@util/date-iterator'
import { MILL_PER_HOUR, MILL_PER_MINUTE, StatDay, type StatRange } from '@util/day'
import { clamp } from '@util/number'
import type {
    ComposeOption, DataZoomComponentOption, GridComponentOption, ScatterSeriesOption, TooltipComponentOption,
    VisualMapComponentOption,
} from "echarts"

type EcOption = ComposeOption<
    | ScatterSeriesOption
    | TooltipComponentOption
    | GridComponentOption
    | VisualMapComponentOption
    | DataZoomComponentOption
>

export type BizOption = {
    dateRange: StatRange
    weekStart: tt4b.WeekStart
    value: { [date: string]: number }
}

type HeatMax = { unit: 'hours' | 'minutes', value: number }
type HeatBin = { max?: HeatMax, color: string }

const HEAT_BINS: HeatBin[] = [
    { max: { unit: 'minutes', value: 0 }, color: '--echarts-heat-na' },
    { max: { unit: 'minutes', value: 10 }, color: '--echarts-heat-0' },
    { max: { unit: 'minutes', value: 30 }, color: '--echarts-heat-1' },
    { max: { unit: 'hours', value: 1 }, color: '--echarts-heat-2' },
    { max: { unit: 'hours', value: 2 }, color: '--echarts-heat-3' },
    { max: { unit: 'hours', value: 4 }, color: '--echarts-heat-4' },
    { color: '--echarts-heat-5' }
]

const UNIT: Record<HeatMax['unit'], { conversion: number, fmt: Intl.NumberFormat }> = {
    hours: { conversion: MILL_PER_HOUR, fmt: unitFmt('hour') },
    minutes: { conversion: MILL_PER_MINUTE, fmt: unitFmt('minute') }
}

const bandLabel = (max: HeatBin['max'], prev: HeatBin['max']): string => {
    if (!prev) {
        if (!max) throw new Error("The first heat bin must declare an upper bound")
        const fmt = UNIT[max.unit].fmt
        return max.value ? fmt.formatRange(0, max.value) : fmt.format(max.value)
    }
    if (!max) return `${UNIT[prev.unit].fmt.format(prev.value)}+`
    const { fmt, conversion: prevCvs } = UNIT[prev.unit]
    const maxVal = (max.value * UNIT[max.unit].conversion / prevCvs)
    return fmt.formatRange(prev.value, maxVal)
}

const CELL = { gap: 6 }
const GRID = { left: 40, top: 4, right: 6, scrollBottom: 64, fitBottom: 52 }
const VISUAL_MAP = { item: 10, textGap: 3, itemGap: 16, fontSize: 11.5, rowHeight: 14, rowGap: 6 }

const colLabels = (dateRange: StatRange): string[] => {
    const fmt = dateFmt({ month: 'short' })
    const labels: string[] = []
    let lastMonth: number | undefined
    for (let ws = dateRange.start; ws <= dateRange.end; ws = ws.addDays(7)) {
        const we = ws.addDays(6)
        const uniqueMonth = ws.y === we.y && ws.m === we.m ? ws.m : undefined
        if (uniqueMonth && uniqueMonth !== lastMonth) {
            lastMonth = uniqueMonth
            labels.push(fmt.format(new Temporal.PlainDate(2000, uniqueMonth, 1)))
        } else {
            labels.push('')
        }
    }
    return labels
}

type Piece = {
    min: number
    max: number
    label: string
    color?: string
}

class Wrapper extends EchartsWrapper<BizOption, EcOption> {
    protected override isSizeSensitize: boolean = true

    protected async generateOption(option: BizOption): Promise<EcOption> {
        if (!option) return {}

        const { dateRange, value, weekStart } = option
        const weekCount = Math.ceil(dateRange.days() / 7)

        const data: CalendarValue[] = [...DateIterator.of(dateRange)].map((date, i) => [Math.floor(i / 7), 6 - i % 7, value[date] || -1, date])

        const labelColor = getSecondaryTextColor()
        const { clientWidth: boxW, clientHeight: boxH } = this.getDom()
        const legend = this.legend(boxW)
        const availW = Math.max(0, boxW - GRID.left - GRID.right)
        const fitSize = Math.max(1, (boxH - GRID.top - GRID.fitBottom - legend.height) / 7 - CELL.gap)
        const showScroll = availW > 0 && clamp(Math.floor(availW / (fitSize + CELL.gap)), 1, weekCount) < weekCount
        const reserve = showScroll ? GRID.scrollBottom : GRID.fitBottom
        const cellSize = Math.max(1, (boxH - GRID.top - reserve - legend.height) / 7 - CELL.gap)
        const visible = clamp(Math.floor(availW / (cellSize + CELL.gap)), 1, weekCount)
        const startRatio = weekCount ? ((weekCount - visible) / weekCount) * 100 : 0
        const tooltipDateFmt = dateFmt({ year: 'numeric', month: 'short', day: 'numeric' })

        return {
            tooltip: {
                borderWidth: 0,
                formatter: params => {
                    const value = getTooltipValue(params)
                    if (!isCalendarValue(value) || value[2] <= 0) return ''
                    const day = StatDay.parse(value[3])
                    if (!day) return ''
                    return `${tooltipDateFmt.format(day.toDate())}<br /><b>${fmtDur(value[2])}</b>`
                },
            },
            grid: {
                left: GRID.left,
                width: availW,
                top: GRID.top,
                bottom: reserve + legend.height
            },
            dataZoom: [{
                type: 'inside',
                start: startRatio,
                minValueSpan: visible - 1,
                maxValueSpan: visible - 1,
                zoomOnMouseWheel: false,
                moveOnMouseMove: false,
                moveOnMouseWheel: true,
            }, {
                type: 'slider',
                left: GRID.left,
                right: GRID.right,
                bottom: 34 + legend.height,
                height: 6,
                show: showScroll,
                start: startRatio,
                zoomLock: true,
                brushSelect: false,
                showDetail: false,
                showDataShadow: false,
                handleSize: 0,
                moveHandleSize: 0,
                borderColor: 'transparent',
                fillerColor: getCssVariable('--echarts-scroll-thumb'),
            }],
            xAxis: {
                type: 'category',
                data: colLabels(dateRange),
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { margin: 6, fontSize: 10, color: labelColor, interval: 0 },
            },
            yAxis: {
                type: 'category',
                data: getWeekDays(weekStart),
                axisLabel: { fontSize: 10, color: labelColor },
                axisLine: { show: false },
                axisTick: { show: false },
            },
            visualMap: legend.lines.map((pieces, idx) => ({
                type: 'piecewise',
                dimension: 2,
                seriesIndex: [idx],
                orient: 'horizontal',
                left: 'center',
                bottom: (legend.lines.length - 1 - idx) * legend.step,
                itemWidth: VISUAL_MAP.item,
                itemHeight: VISUAL_MAP.item,
                itemGap: VISUAL_MAP.itemGap,
                textGap: VISUAL_MAP.textGap,
                textStyle: { fontSize: VISUAL_MAP.fontSize, color: labelColor },
                pieces,
            })),
            series: legend.lines.map(pieces => ({
                type: 'scatter',
                symbol: 'roundRect',
                symbolSize: cellSize,
                itemStyle: {
                    borderWidth: 1,
                    borderColor: getCssVariable('--echarts-heat-border'),
                },
                emphasis: {
                    scale: false,
                    itemStyle: {
                        borderWidth: 1.5,
                        borderColor: getCssVariable('--echarts-series-color-1'),
                    },
                },
                data: data.filter(([, , v]) => pieces.some(({ min, max }) => min <= v && v < max)).map(value => ({ value })),
            })),
        }
    }

    private legend(boxW: number) {
        let line: Piece[] = []
        const lines: Piece[][] = [line]
        let used = 0
        HEAT_BINS.forEach(({ max, color }, idx) => {
            const prev = HEAT_BINS[idx - 1]?.max
            const piece: Piece = {
                min: prev ? UNIT[prev.unit].conversion * prev.value : Number.NEGATIVE_INFINITY,
                max: max ? UNIT[max.unit].conversion * max.value : Number.POSITIVE_INFINITY,
                label: bandLabel(max, prev),
                color: getCssVariable(color),
            }

            const pw = VISUAL_MAP.item + VISUAL_MAP.textGap + VISUAL_MAP.itemGap
                + this.measureText(piece.label, VISUAL_MAP.fontSize)
            used += pw
            if (line.length && used > boxW) {
                line = [piece]
                lines.push(line)
                used = pw
            } else {
                line.push(piece)
            }
        })

        const step = VISUAL_MAP.rowHeight + VISUAL_MAP.rowGap
        const height = (lines.length - 1) * step
        return { lines, step, height }
    }
}

export default Wrapper