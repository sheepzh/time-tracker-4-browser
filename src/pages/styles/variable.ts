/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import type { TooltipComponentOption } from 'echarts'
import { camelize, type CSSProperties } from "vue"

type Variant = "primary" | "success" | "warning" | "info" | "danger"

export type ColorVariant = Variant

type TextVariant = "primary" | "regular" | "secondary"

type ColorUsage = 'fill' | 'border'

export const colorVariant = (variant: Variant, effect?: 'dark' | 'light', level?: number) => {
    let res = `--el-color-${variant}`
    if (effect) {
        res += `-${effect}`
        if (level !== undefined) {
            res += `-${level}`
        }
    }
    return res
}

export const colorUsage = (usage: ColorUsage) => `--el-${usage}-color`

export const textColor = (variant: TextVariant) => `--el-text-color-${variant}`

export const getStyle = (
    element: HTMLElement,
    styleName: keyof CSSProperties
): string => {
    if (!element || !styleName) return ''

    let key = camelize(styleName)
    if (key === 'float') key = 'cssFloat'
    try {
        const style = (element.style as any)[key]
        if (style) return style
        const computed: any = document.defaultView?.getComputedStyle(element, '')
        return computed ? computed[key] : ''
    } catch {
        return (element.style as any)[key]
    }
}

export function getCssVariable(varName: string, eleOrSelector?: HTMLElement | string): string | undefined {
    const ele = typeof eleOrSelector === 'string' ? document.querySelector(eleOrSelector) : eleOrSelector
    const realEle = ele ?? document.documentElement
    if (!realEle) {
        return undefined
    }
    return getComputedStyle(realEle).getPropertyValue(varName)
}

export function getPrimaryTextColor(): string | undefined {
    return getCssVariable(textColor("primary"))
}

export function getRegularTextColor(): string | undefined {
    return getCssVariable(textColor("regular"))
}

export function getSecondaryTextColor(): string | undefined {
    return getCssVariable(textColor("secondary"))
}

export function getInfoColor(): string | undefined {
    return getColor('info')
}

export function getColor(variant: Variant): string | undefined {
    return getCssVariable(colorVariant(variant))
}

export const cvtGroupColor = (color?: `${chrome.tabGroups.Color}`): string => {
    switch (color) {
        case 'grey': return '#5F6369'
        case 'blue': return '#1974E8'
        case 'yellow': return '#F9AB03'
        case 'red': return '#DA3025'
        case 'green': return '#198139'
        case 'pink': return '#D01984'
        case 'purple': return '#A143F5'
        case 'cyan': return '#027B84'
        case 'orange': return '#FA913E'
        case undefined: return '#000'
    }
}

/**
 * Keep the tooltip inside the chart container and wrap the long content
 */
export const CONFINE_TOOLTIP_OPTION: Pick<TooltipComponentOption, 'confine' | 'extraCssText'> = {
    confine: true,
    extraCssText: 'max-width: 100%; white-space: normal; overflow-wrap: anywhere; box-sizing: border-box;',
}

export const indicatorColor = (idx: 1 | 2) => `--el-indicator-value-${idx}`

export const trendColor = (rising: boolean) => `--echarts-${rising ? 'increase' : 'decrease'}-color`