import { dateFmt, t, unitFmt } from '@app/locale'
import { getSeriesPalette, getTooltipParam, LEGEND, tooltipDot } from '@app/util/echarts'
import { EchartsWrapper } from '@hooks'
import { getPrimaryTextColor, getSecondaryTextColor } from '@pages/styles/variable'
import { fmtDur } from '@pages/util/time'
import { groupBy, toMap } from '@util/array'
import DateIterator from '@util/date-iterator'
import { MILL_PER_HOUR, MILL_PER_MINUTE, MILL_PER_SECOND } from '@util/day'
import { clamp } from '@util/number'
import { CATE_NOT_SET_ID } from '@util/site'
import type {
    ComposeOption, CustomSeriesOption, CustomSeriesRenderItem, DataZoomComponentOption, GridComponentOption,
    LegendComponentOption, TooltipComponentOption,
} from 'echarts'
import { graphic } from "echarts/core"
import { createObjectGuard, isNumber } from 'typescript-guard'
import type { TimelineData } from '../types'

export type BizData = TimelineData & {
    merge: tt4b.timeline.MergeMethod
}

const CLOCK_END = 24 * MILL_PER_HOUR

export type EcOption = ComposeOption<
    | CustomSeriesOption
    | GridComponentOption
    | TooltipComponentOption
    | LegendComponentOption
    | DataZoomComponentOption
>

type MyValue = [
    yIndex: number,
    start: number, // milliseconds, offset of this day
    end: number, // milliseconds, offset of this day
    duration: number,
]

const formatTime = (val: number, incSec?: boolean) => {
    const hour = Math.floor(val / MILL_PER_HOUR) % 24
    const minute = Math.floor(val / MILL_PER_MINUTE) % 60
    const second = Math.floor(val / MILL_PER_SECOND) % 60
    const fmt = dateFmt({
        hourCycle: "h23",
        hour: "2-digit", minute: "2-digit", second: incSec ? "2-digit" : undefined,
    })
    return fmt.format(new Temporal.PlainTime(hour, minute, incSec ? second : undefined))
}

const formatDuration = (duration: number): string => {
    if (duration < MILL_PER_SECOND) {
        return unitFmt("millisecond").format(duration)
    } else if (duration < MILL_PER_SECOND * 10) {
        return unitFmt("second", 1).format(duration / MILL_PER_SECOND)
    } else {
        return fmtDur(duration)
    }
}

const LEGEND_WIDTH = 180

type Rect = Parameters<typeof graphic.clipRectByRect>[1]
const isRect = createObjectGuard<Rect>({
    x: isNumber,
    y: isNumber,
    width: isNumber,
    height: isNumber,
})

const renderItem: CustomSeriesRenderItem = (params, api) => {
    const coord = isRect(params.coordSys) ? params.coordSys : undefined
    if (!coord) return undefined

    const categoryIndex = api.value(0)
    const [sX = 0, sY = 0] = api.coord([api.value(1), categoryIndex])
    const [eX = 0] = api.coord([api.value(2), categoryIndex])

    const size = api.size?.([0, 1])
    const height = ((Array.isArray(size) ? size[1] : size) ?? 0) * 0.6
    const tickRect: Rect = {
        x: sX, y: sY - height / 2,
        width: eX - sX, height,
    }
    return {
        type: 'rect',
        transition: ['shape', 'style'],
        shape: graphic.clipRectByRect(tickRect, coord) ?? tickRect,
        style: { fill: api.visual('color') },
        focus: 'series',
    }
}

const calcDataZoomDefaultRange = (series: { data: MyValue[] }[], cap: number): [start: number, end: number] => {
    const data = series.flatMap(({ data }) => data)
    if (!data.length) return [0, cap]
    const [dataMin, dataMax] = data
        .reduce(([min, max], [, start, end]) => [Math.min(min, start), Math.max(max, end)], [cap, 0])
    const interval = 30 * MILL_PER_MINUTE
    const min = Math.max(0, Math.floor(dataMin / interval) * interval)
    const max = Math.min(cap, Math.ceil(dataMax / interval) * interval)
    return [min, max]
}

const DAY_FMT = dateFmt({ month: 'short', day: '2-digit' })
const collectChartData = ({ activities, dateRange, merge, dayStart }: BizData) => {
    const rows = [...DateIterator.of(dateRange, d => d)].map(day => ({
        date: DAY_FMT.format(day.toDate()),
        range: [day.startTime(dayStart), day.next().startTime(dayStart)] as const,
    }))
    const groups = groupBy(activities, activity => activity.seriesKey, list => ({
        list,
        total: list.reduce((total, activity) => total + activity.duration, 0),
    }))
    const colors = getSeriesPalette()
    const legendData = Object.entries(groups)
        .sort(([, a], [, b]) => b.total - a.total)
        .map(([key, { list }], index) => ({
            name: key,
            displayName: merge === 'cate' && key === String(CATE_NOT_SET_ID)
                ? t(msg => msg.shared.cate.notSet)
                : list.at(-1)?.seriesName,
            color: colors[index % (colors.length || 1)] ?? '#000',
        }))
    const legendMap = toMap(legendData, legend => legend.name)
    const series = Object.entries(groups).map(([key, { list }]) => ({
        name: key,
        type: 'custom',
        id: `${merge}-${key}`,
        itemStyle: { color: legendMap[key]?.color },
        encode: {
            x: [1, 2],
            y: 0,
        },
        renderItem,
        selectedMode: true,
        data: rows.flatMap(({ range: [from, to] }, yIndex) => list.flatMap<MyValue>(activity => {
            const start = Math.max(activity.start, from)
            const duration = Math.min(activity.start + activity.duration, to) - start
            if (!(duration > 0)) return []
            const offset = start - from
            return [[yIndex, offset, offset + duration, duration]]
        })),
    } satisfies CustomSeriesOption)).filter(series => series.data.length)
    const axisMax = rows.reduce((max, { range: [from, to] }) => Math.max(max, to - from), CLOCK_END)
    return { dates: rows.map(row => row.date), series, legendData, legendMap, axisMax }
}

class Wrapper extends EchartsWrapper<BizData, EcOption> {
    protected override replaceSeries: boolean = true
    protected override isSizeSensitize: boolean = true

    protected async generateOption(bizData: BizData): Promise<EcOption> {
        const { merge, dayStart } = bizData
        const dayStartMs = dayStart * MILL_PER_MINUTE
        const domWidth = this.getDomWidth()
        const gridLeft = clamp(domWidth * .05, 30, 60)
        const primaryTextColor = getPrimaryTextColor()

        const { dates, series, legendData, legendMap, axisMax } = collectChartData(bizData)

        const tooltipSeriesName = (key: string | undefined) => {
            if (!key) return ''
            const name = legendMap[key]?.displayName
            if (merge === 'cate') return name ?? key
            return name ? `${name} (${key})` : key
        }

        const [zoomStart, zoomEnd] = calcDataZoomDefaultRange(series, axisMax)

        return {
            grid: {
                left: gridLeft, width: domWidth - gridLeft - LEGEND_WIDTH,
                bottom: '35%', height: '60%',
            },
            dataZoom: {
                type: 'slider',
                filterMode: 'weakFilter',
                borderColor: 'transparent',
                bottom: 5,
                height: 20,
                labelFormatter: '',
                handleStyle: { opacity: 0 },
                startValue: zoomStart,
                endValue: zoomEnd,
            },
            yAxis: {
                type: 'category',
                data: dates,
                axisTick: {
                    show: false,
                },
                axisLine: { show: false, },
                axisLabel: { color: primaryTextColor }
            },
            xAxis: {
                type: 'value',
                offset: 0,
                min: 0,
                max: axisMax,
                minInterval: 10 * MILL_PER_MINUTE,
                interval: 4 * MILL_PER_HOUR,
                axisLabel: {
                    formatter: val => formatTime(dayStartMs + val),
                    color: primaryTextColor,
                },
                splitLine: { show: false },
            },
            tooltip: {
                position: 'top',
                borderWidth: 0,
                formatter: params => {
                    const param = getTooltipParam(params)
                    if (!param) return ''
                    const { value, seriesName, color } = param
                    const [, start, , duration] = value as MyValue
                    const rangeStr = `${formatTime(dayStartMs + start, true)} ~ ${formatDuration(duration)}`
                    return `${tooltipDot(color)} ${tooltipSeriesName(seriesName)}<br/>${rangeStr}`
                },
            },
            series,
            legend: {
                type: 'scroll',
                orient: 'vertical',
                align: 'left',
                top: '6%',
                right: 0,
                icon: 'roundRect',
                textStyle: {
                    fontSize: LEGEND.labelSize,
                    width: 120,
                    color: getSecondaryTextColor(),
                    overflow: 'truncate',
                },
                itemWidth: LEGEND.swatchSize,
                itemHeight: LEGEND.swatchSize,
                itemGap: 6,
                data: legendData.map(({ name, color }) => ({ name, itemStyle: { color } })),
                formatter: name => legendMap[name]?.displayName ?? name,
            }
        }
    }
}

export default Wrapper