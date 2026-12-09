import { getCssVariable, getSecondaryTextColor } from "@pages/styles/variable"
import { fmtDur } from '@pages/util/time'
import { range } from "@util/array"
import { MILL_PER_HOUR } from '@util/day'
import { isRecord } from '@util/guard'
import { truthy } from '@util/lang'
import { addVector, multiTuple, subVector } from "@util/tuple"
import type { LegendComponentOption, YAxisComponentOption } from 'echarts'
import { type LinearGradientObject } from "echarts"
import type { TopLevelFormatterParams, ZRColor } from "echarts/types/dist/shared"
import type { AxisBaseOption } from 'echarts/types/src/coord/axisCommonTypes.js'
import type { LabelCommonOption, ZRLineType } from 'echarts/types/src/util/types.js'
import { createGuard } from 'typescript-guard'

const splitColorVectors = (vectorRange: Tuple<Vector<3>, 2>, count: number, gradientFactor?: number): Vector<3>[] => {
    gradientFactor ??= 1.3
    const [v1, v2] = vectorRange
    if (count === 1) return [v1]

    const delta = subVector(v2, v1)
    const last = count - 1

    return range(count).map(i => {
        const t = Math.pow(i / last, gradientFactor)
        return addVector(v1, multiTuple(delta, t))
    })
}

type StepColorOption = {
    startColor?: string
    gradientFactor?: number
}

export const getStepColors = (count: number, option?: StepColorOption): string[] => {
    const { startColor, gradientFactor } = option ?? {}
    const p1 = startColor ?? getCssVariable('--echarts-step-color-1') ?? ''
    const p2 = getCssVariable('--echarts-step-color-2') ?? ''

    if (!p1 || !p2) return [p1, p2].filter(Boolean)
    if (count <= 0) return []

    const c1 = cvtColor2Vector(p1)
    const c2 = cvtColor2Vector(p2)

    return splitColorVectors([c1, c2], count, gradientFactor)
        .map(v => `rgb(${v[0].toFixed(1)}, ${v[1].toFixed(1)}, ${v[2].toFixed(1)})`)
}

/**
 * #ffffff => [255,255,255]
 */
const cvtColor2Vector = (color: string): Vector<3> => {
    if (color.length === 4) {
        // #fff
        return [color.charAt(1), color.charAt(2), color.charAt(3)]
            .map(c => Number.parseInt(`0x${c}${c}`)) as [number, number, number]
    }
    return [color.substring(1, 3), color.substring(3, 5), color.substring(5, 7)]
        .map(c => Number.parseInt('0x' + c)) as [number, number, number]
}

export const getSeriesPalette = (): string[] => truthy(
    ...range(7).map(idx => getCssVariable(`--echarts-series-color-${idx + 1}`))
)

export const getOtherColor = () => getCssVariable('--echarts-series-color-other')

const linearGradientColor = (color1: string, color2: string): LinearGradientObject => ({
    type: "linear",
    x: 0, y: 0,
    x2: 0, y2: 1,
    colorStops: [
        { offset: 0, color: color1 },
        { offset: 1, color: color2 },
    ],
})

export const getLineSeriesPalette = (): Tuple<LinearGradientObject, 3> => ([
    linearGradientColor('#37A2FF', '#7415DB'),
    linearGradientColor('#FF0087', '#87009D'),
    linearGradientColor('#FFD600', '#DEAD00'),
])

export const getCompareColor = (): [string?, string?] => ([
    getCssVariable('--echarts-compare-color-1'),
    getCssVariable('--echarts-compare-color-2'),
])

const getDotColor = (color?: ZRColor): string => {
    if (typeof color === 'string') return color
    if (color?.type === 'linear') {
        const value = color.colorStops[0]?.color
        if (value) return value
    }
    return '#f0f0f0'
}

export const tooltipDot = (color?: ZRColor) => {
    return `<div style="display:inline-block; background-color: ${getDotColor(color)}; width: 8px; height: 8px; border-radius: 4px; margin-top: 1px; margin-bottom: 1px;"></div>`
}

export const tooltipFlexLine = (left: string, right: string, gap: number = 20): string => `
    <div style="display: flex; justify-content: space-between; margin: 0px; gap: ${gap}px">
        <span>
            ${left}
        </span>
        <span style="">
            ${right}
        </span>
    </div>
`

export const tooltipSpaceLine = (height: number = 4): string => {
    return `<div style="width: 100%; height: ${height}px; background-color: transparent"></div>`
}

export const getPieBorderColor = () => getCssVariable('--echarts-pie-border-color')

export const getTooltipValue = (params: TopLevelFormatterParams) => {
    const { data } = getTooltipParam(params) ?? {}
    return isRecord(data) ? data.value : undefined
}

export const getTooltipParam = (p: TopLevelFormatterParams) => Array.isArray(p) ? p[0] : p

export type CalendarValue = [
    x: number,
    y: number,
    dailyMill: number,
    date: string, // yyyymmdd
]

export const isCalendarValue = createGuard<CalendarValue>(v =>
    Array.isArray(v)
    && typeof v[0] === 'number'
    && typeof v[1] === 'number'
    && typeof v[2] === 'number'
    && typeof v[3] === 'string'
)

export const trendColor = (rising: boolean) => `--echarts-${rising ? 'increase' : 'decrease'}-color`

export const getAxisPointColor = () => getCssVariable('--echarts-axis-pointer-color')

export const getScrollThumbColor = () => getCssVariable('--echarts-scroll-thumb')

export const axisLabelBase = (): LabelCommonOption => ({
    color: getSecondaryTextColor(),
    fontSize: 11,
})

export const axisBase = (): Pick<AxisBaseOption, 'axisTick' | 'axisLine'> => ({
    axisTick: { show: false },
    axisLine: { show: false },
})

export const axisSplitLine = (type?: ZRLineType): Exclude<AxisBaseOption['splitLine'], undefined> => ({
    lineStyle: {
        color: getCssVariable('--echarts-axis-split-color'),
        type,
    }
})

export const legendBase = (): LegendComponentOption => ({
    itemWidth: 8,
    itemHeight: 8,
    itemGap: 16,
    textStyle: { color: getSecondaryTextColor() },
})

export const hourAxis = (maxMills: number): YAxisComponentOption => {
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
        splitLine: axisSplitLine(),
    }
}
