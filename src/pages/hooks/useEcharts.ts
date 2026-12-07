
/**
 * Copyright (c) 2024-present Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { getOption } from "@api/sw/option"
import { processAnimation, processAria, processFont, processRtl, processTooltip } from "@util/echarts"
import { truthy } from '@util/lang'
import { type AriaComponentOption, type ComposeOption, type SeriesOption, type TitleComponentOption } from "echarts"
import type { ECharts } from "echarts/core"
import { type Ref, isRef, onMounted, ref, watch } from "vue"
import { useElementSize } from './useElementSize'
import { type RequestOption, useRequest } from './useRequest'
import { useWindowSize } from "./useWindowSize"

type BaseEchartsOption = ComposeOption<
    | AriaComponentOption
    | TitleComponentOption
    | SeriesOption
>

type EchartsEntry = typeof import("@pages/util/echarts")
let loading: Promise<void> | undefined
let createChart: EchartsEntry["init"] | undefined

const loadEcharts = (): Promise<void> => {
    loading ??= import("@pages/util/echarts").then(({ registerEcharts, init }) => {
        registerEcharts()
        createChart = init
    })
    return loading
}

export abstract class EchartsWrapper<BizOption, EchartsOption> {
    public instance: ECharts | undefined
    /**
     * true if need to re-generate option while size changing, or false
     */
    protected isSizeSensitize: boolean = false
    /**
     * true if need to clear all the before series when setOption
     */
    protected replaceSeries: boolean = false
    protected lastBizOption: BizOption | undefined
    /**
     * Fix the font family
     * @see https://github.com/sheepzh/time-tracker-4-browser/issues/623
     */
    private textFontFamily: string | undefined

    init(container: HTMLDivElement) {
        if (!createChart) throw new Error("Echarts is not loaded yet, await loadEcharts() before initializing the wrapper")
        this.instance = createChart(container)
        this.textFontFamily = getComputedStyle(container).fontFamily
    }

    async render(biz: BizOption) {
        if (!this.instance) return
        this.lastBizOption = biz
        await this.innerRender()
    }

    private async innerRender() {
        const biz = this.lastBizOption
        const option = biz && await this.generateOption(biz)
        if (!option) return

        await this.postChartOption(option)

        const replaceMerge = this.replaceSeries ? ['series'] : undefined
        this.instance?.setOption(option, { notMerge: false, replaceMerge })
    }

    protected async postChartOption(option: EchartsOption & BaseEchartsOption) {
        const { chartDecal, chartAnimationDuration } = await getOption()
        processAnimation(option, chartAnimationDuration)
        processAria(option, chartDecal)
        processRtl(option)
        this.textFontFamily && processFont(option, this.textFontFamily)
        processTooltip(option)
    }

    async resize() {
        if (!this.instance) return
        this.isSizeSensitize && await this.innerRender()
        this.instance.resize()
    }

    protected getDom(): HTMLElement {
        return this.instance!.getDom()
    }

    protected abstract generateOption(biz: BizOption): Awaitable<EchartsOption>

    protected getDomWidth(): number {
        return this.getDom()?.clientWidth ?? 0
    }

    protected measureText(text: string, fontSize?: number, fontWeight?: number): number {
        const ctx = document.createElement('canvas').getContext('2d')
        if (!ctx) return 0
        ctx.font = truthy(fontWeight?.toString(), fontSize && `${fontSize}px`, this.textFontFamily).join(' ')
        return ctx.measureText(text).width ?? 0
    }
}

type Options<BizOption> = Pick<RequestOption<never, never>, 'manual' | 'deps'> & {
    afterInit?: ArgCallback<EchartsWrapper<BizOption, unknown>>
}

type StrictData<Data, BizOption> = Data & Record<Exclude<keyof Data, keyof BizOption>, never>

export const useEcharts = <BizOption, Data extends BizOption = BizOption>(
    Wrapper: new () => EchartsWrapper<BizOption, unknown>,
    fetch: (() => Awaitable<StrictData<Data, BizOption>>) | Ref<StrictData<Data, BizOption>>,
    { afterInit, manual, deps }: Options<BizOption> = {},
) => {
    const elRef = ref<HTMLDivElement>()
    const wrapper = new Wrapper()

    const data = isRef(fetch) ? fetch : useRequest(fetch, { manual, deps, loadingTarget: elRef }).data

    onMounted(async () => {
        // The wrapper cannot be initialized before echarts is loaded, including the delayed case
        // where the element reference is filled after the mount
        await loadEcharts()

        const target = elRef.value
        if (target) {
            wrapper.init(target)
            afterInit?.(wrapper)

            watch(data, () => data.value && wrapper.render(data.value), { immediate: true })
            // Rerender when dependencies change
            isRef(fetch) && deps && watch(deps, () => data.value && wrapper.render(data.value))
        }
        // The element reference perhaps change, reinitialize again
        watch(elRef, () => elRef.value && wrapper.init(elRef.value))
    })

    const winSize = useWindowSize()
    const elSize = useElementSize(elRef, { debounce: 50 })
    watch([winSize, elSize], () => wrapper.resize())

    return { elRef, wrapper, data }
}