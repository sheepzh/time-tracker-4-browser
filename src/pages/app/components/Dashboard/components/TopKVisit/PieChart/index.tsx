import { getOtherColor, getSeriesPalette } from '@app/util/echarts'
import { useEcharts } from '@hooks'
import { Box, Flex } from '@pages/components'
import { defineComponent, type FunctionalComponent } from "vue"
import { durText, rowLabel } from '../common'
import type { TopKRow } from '../types'
import Wrapper from './Wrapper'

const LegendRow: FunctionalComponent<{ row: TopKRow, color?: string }> = ({ row, color }) => (
    <Flex align='center' gap={6} width='100%' fontSize={12.5}>
        <span style={{
            flexShrink: 0,
            width: 10, height: 10,
            borderRadius: 3, backgroundColor: color,
        }} />
        <Box
            color='text-primary'
            style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >
            {rowLabel(row)}
        </Box>
        <Box color='text-secondary' style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
            {durText(row.value)}
        </Box>
    </Flex>
)

const _default = defineComponent<{ rows: TopKRow[] }>(props => {
    const colors = getSeriesPalette()
    const otherColor = getOtherColor()
    const color = (row: TopKRow, idx: number) => row.other
        ? otherColor
        : colors[idx % colors.length]

    const { elRef } = useEcharts(Wrapper, () => props.rows.map((r, i) => ({ ...r, color: color(r, i) })))
    return () => (
        <Flex height='100%' width='100%' align='center' columnGap={12}>
            <Flex
                flex='0 0 auto'
                align='center' justify='center'
                height='100%' maxWidth='50%' minWidth
                style={{ aspectRatio: '1' }}
            >
                <div ref={elRef} style={{ width: '100%', height: '100%' }} />
            </Flex>
            <Flex column flex={1} gap={6} justify='center' minWidth>
                {props.rows.map((row, idx) => (
                    <LegendRow key={idx} row={row} color={color(row, idx)} />
                ))}
            </Flex>
        </Flex>
    )
}, { props: ['rows'] })

export default _default