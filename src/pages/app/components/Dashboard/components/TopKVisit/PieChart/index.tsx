import { getOtherColor, getSeriesPalette, LEGEND } from '@app/util/echarts'
import { useEcharts } from '@hooks'
import { defineComponent, type FunctionalComponent } from "vue"
import { durText, rowLabel } from '../common'
import type { TopKRow } from '../types'
import Wrapper from './Wrapper'

const LegendRow: FunctionalComponent<{ row: TopKRow, color?: string }> = ({ row, color }) => (
    <div class='flex items-center gap-1.25 w-full text-fg' style={{ fontSize: `${LEGEND.labelSize}px` }}>
        <div
            class='shrink-0 rounded-[3px]'
            style={{ width: `${LEGEND.swatchSize}px`, height: `${LEGEND.swatchSize}px`, backgroundColor: color }}
        />
        <div class='text-fg flex-1 overflow-hidden text-ellipsis whitespace-nowrap'>
            {rowLabel(row)}
        </div>
        <div class='text-fg-weak shrink-0 whitespace-nowrap'>
            {durText(row.value)}
        </div>
    </div>
)

const _default = defineComponent<{ rows: TopKRow[] }>(props => {
    const colors = getSeriesPalette()
    const otherColor = getOtherColor()
    const color = (row: TopKRow, idx: number) => row.other
        ? otherColor
        : colors[idx % colors.length]

    const { elRef } = useEcharts(Wrapper, () => props.rows.map((r, i) => ({ ...r, color: color(r, i) })))
    return () => (
        <div class='flex h-full w-full items-center gap-x-3'>
            <div class='flex flex-[0_0_auto] items-center justify-center h-full max-w-[50%] min-w-0 aspect-square'>
                <div ref={elRef} class='w-full h-full' />
            </div>
            <div class='flex flex-col flex-1 gap-1.5 justify-center min-w-0'>
                {props.rows.map((row, idx) => (
                    <LegendRow key={idx} row={row} color={color(row, idx)} />
                ))}
            </div>
        </div>
    )
}, { props: ['rows'] })

export default _default