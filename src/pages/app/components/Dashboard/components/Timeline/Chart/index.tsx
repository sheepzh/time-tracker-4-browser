/**
 * Copyright (c) 2025 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { useEcharts } from '@hooks'
import type { ECElementEvent, ECharts } from "echarts/core"
import { computed, defineComponent } from "vue"
import type { TimelineData } from '../types'
import Wrapper, { type BizData, type EcOption } from './Wrapper'

const extractLegendSelected = (legends: EcOption['legend']): Record<string, boolean> => {
    if (!legends) return {}
    const result: Record<string, boolean> = {}
    const allLegends = new Set<string>()
    const legendArr = Array.isArray(legends) ? legends : [legends]
    legendArr.forEach(({ data, selected }) => {
        data?.map(d => {
            const name = typeof d === 'string' ? d : d.name
            if (!name) return
            allLegends.add(name)
        })
        Object.entries(selected ?? {}).forEach(([name, val]) => result[name] = val)
    })
    allLegends.forEach(l => result[l] ?? (result[l] = true))
    return result
}

const handleClick = (inst: ECharts, ev: ECElementEvent) => {
    const { type, seriesName } = ev
    if (type !== 'click' || !seriesName) return

    const option = inst.getOption() as EcOption
    const currSelected = extractLegendSelected(option.legend)
    const isOnlyCurrSelected = !!currSelected[seriesName] && Object.values(currSelected).filter(r => !!r).length === 1
    const seriesNames2Toggle = isOnlyCurrSelected
        ? Object.keys(currSelected).filter(k => k !== seriesName)
        : Object.entries(currSelected).filter(([k, v]) => k !== seriesName && !!v).map(([k]) => k)
    seriesNames2Toggle.forEach(name => inst.dispatchAction({ type: "legendToggleSelect", name }))
}

type Props = {
    data: TimelineData
    merge: tt4b.timeline.MergeMethod
}

const TimelineChart = defineComponent<Props>(props => {
    const bizData = computed<BizData>(() => ({ ...props.data, merge: props.merge }))

    const { elRef } = useEcharts(Wrapper, bizData, {
        afterInit: ew => {
            const inst = ew.instance
            if (!inst) return
            inst.on('click', ev => handleClick(inst, ev))
        }
    })

    return () => <div ref={elRef} style={{ flex: 1 }} />
}, { props: ['data', 'merge'] })

export default TimelineChart