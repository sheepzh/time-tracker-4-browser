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
import { groupBy } from "@util/array"
import DateIterator from '@util/date-iterator'
import { MILL_PER_HOUR, MILL_PER_MINUTE, StatDay, type StatRange } from '@util/day'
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

const CELL = { gap: 6, ratio: 1.618 }
const GRID = { left: 40, top: 4, right: 6, scrollBottom: 64, fitBottom: 52 }
const VISUAL_MAP = { item: 10, textGap: 3, itemGap: 16, fontSize: 11.5, rowHeight: 14, rowGap: 6 }

function getXAxisLabelMap(data: CalendarValue[]): { [x: string]: string } {
    const result: Record<string, string> = {}
    const xAndMonthMap = groupBy(data, e => e[0], grouped => new Set(grouped.map(a => a[3].substring(4, 6))))
    let lastMonth: string | undefined
    const fmt = dateFmt({ month: "short" })
    Object.entries(xAndMonthMap).forEach(([x, monthSet]) => {
        if (monthSet.size != 1) return
        const currentMonth = Array.from(monthSet)[0]
        if (!currentMonth || currentMonth === lastMonth) return
        lastMonth = currentMonth
        result[x] = fmt.format(new Date(0, parseInt(currentMonth) - 1))
    })
    return result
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
        const data = [...DateIterator.of(dateRange)].map((date, index) => {
            const dailyMills = value[date] || -1
            const colIndex = parseInt((index / 7).toString())
            const weekDay = index % 7
            const x = colIndex, y = 7 - (1 + weekDay)
            return [x, y, dailyMills, date] satisfies CalendarValue
        })
        const weekDays = getWeekDays(weekStart)

        const dom = this.getDom()
        const xAxisLabelMap = getXAxisLabelMap(data)
        const labelColor = getSecondaryTextColor()
        const { width: boxW, height: boxH } = dom.getBoundingClientRect()
        const legendLines = this.legend()
        const legendStep = VISUAL_MAP.rowHeight + VISUAL_MAP.rowGap
        const legendHeight = (legendLines.length - 1) * legendStep
        const inLine = (line: Piece[], value: number) => line.some(({ min, max }) => min <= value && value < max)
        const rowCount = weekDays.length
        const weekCount = new Set(data.map(v => v[0])).size
        const availW = Math.max(0, boxW - GRID.left - GRID.right)
        const availH = Math.max(0, boxH - GRID.top - GRID.scrollBottom - legendHeight)
        const cellH = Math.max(1, availH / rowCount - CELL.gap)
        const wideW = cellH * CELL.ratio
        const spreadW = (cell: number) => weekCount * (cell + CELL.gap)
        const cellW = availW > spreadW(wideW) ? wideW : availW >= spreadW(cellH) ? availW / weekCount - CELL.gap : cellH
        const gridW = Math.min(availW, spreadW(wideW))
        const gridLeft = GRID.left + (availW - gridW) / 2
        const visible = Math.max(1, Math.min(weekCount, Math.floor(availW / (cellH + CELL.gap))))
        const needScroll = availW > 0 && visible < weekCount
        const startRatio = weekCount ? ((weekCount - visible) / weekCount) * 100 : 0
        const gridBottom = (needScroll ? GRID.scrollBottom : GRID.fitBottom) + legendHeight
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
            grid: { left: gridLeft, width: gridW, top: GRID.top, bottom: gridBottom },
            dataZoom: [{
                type: 'inside',
                start: startRatio,
                end: 100,
                minValueSpan: visible - 1,
                maxValueSpan: visible - 1,
                zoomOnMouseWheel: false,
                moveOnMouseMove: false,
                moveOnMouseWheel: true,
            }, {
                type: 'slider',
                left: GRID.left,
                right: GRID.right,
                bottom: 34 + legendHeight,
                height: 6,
                show: needScroll,
                start: startRatio,
                end: 100,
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
                data: Array.from({ length: weekCount }, (_, i) => `${i}`),
                axisLine: { show: false },
                axisTick: { show: false, alignWithLabel: true },
                axisLabel: {
                    formatter: x => xAxisLabelMap[x] ?? '',
                    margin: 6, fontSize: 10, color: labelColor,
                },
            },
            yAxis: {
                type: 'category',
                data: weekDays,
                axisLabel: {
                    formatter: (_, idx) => weekDays[idx] ?? '',
                    margin: 8, fontSize: 10, color: labelColor,
                },
                axisLine: { show: false },
                axisTick: { show: false, alignWithLabel: true },
            },
            visualMap: legendLines.map((pieces, idx) => ({
                type: 'piecewise',
                dimension: 2,
                seriesIndex: [idx],
                orient: 'horizontal',
                left: 'center',
                bottom: (legendLines.length - 1 - idx) * legendStep,
                itemWidth: VISUAL_MAP.item,
                itemHeight: VISUAL_MAP.item,
                itemGap: VISUAL_MAP.itemGap,
                textGap: VISUAL_MAP.textGap,
                textStyle: { fontSize: VISUAL_MAP.fontSize, color: labelColor },
                pieces,
            })),
            series: legendLines.map(pieces => ({
                type: 'scatter',
                symbol: 'roundRect',
                symbolSize: [cellW, cellH],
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
                data: data.filter(([, , value]) => inLine(pieces, value)).map(value => ({ value })),
            })),
        }
    }

    private legend() {
        const boxW = this.getDomWidth()
        const lines: Piece[][] = [[]]
        let used = 0
        HEAT_BINS.forEach(({ max, color }, idx) => {
            const line = lines.at(-1)
            if (!line) return // won't happen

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
                lines.push([piece])
                used = pw
            } else {
                line.push(piece)
            }
        })
        return lines
    }
}

export default Wrapper