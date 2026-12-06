import { ptFmt, t } from '@app/locale'
import { getSeriesPalette } from '@app/util/echarts'
import { Box, Flex } from '@pages/components'
import { fmtDur } from '@pages/util/time'
import type { FunctionalComponent } from 'vue'
import type { TopKRow } from './types'

const BAR_HEIGHT = 12

const Bar: FunctionalComponent<{ row: TopKRow, max: number, color: string }> = ({ row, max, color }) => {
    const label = row.other
        ? t(msg => msg.dashboard.topK.other, { count: row.count })
        : row.alias ?? row.host
    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(64px, 112px) minmax(0, 1fr) auto',
            gap: 9,
            alignItems: 'center',
            minWidth: 0,
        }}>
            <div
                title={label}
                style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
                {label}
            </div>
            <Flex
                height={BAR_HEIGHT}
                bgColor='var(--el-fill-color-light)'
                style={{ borderRadius: BAR_HEIGHT / 2, overflow: 'hidden' }}
            >
                <Box
                    height='100%'
                    style={{
                        width: `${max ? Math.min(100, row.value / max * 100) : 0}%`,
                        backgroundColor: color,
                        borderRadius: BAR_HEIGHT / 2,
                    }}
                />
            </Flex>
            <div style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                <Box inline fontSize={12} fontWeight={600}>
                    {fmtDur(row.value, { format: 'auto' })}
                </Box>
                <Box inline fontSize={11} color="text-secondary" style={{ marginInlineStart: 4 }}>
                    {ptFmt(1).format(row.percent)}
                </Box>
            </div>
        </div>
    )
}

const BarChart: FunctionalComponent<{ rows: TopKRow[] }> = ({ rows }) => {
    const colors = getSeriesPalette()
    const max = Math.max(0, ...rows.filter(r => !r.other).map(r => r.value))
    return (
        <Flex flex={1} column justify='space-between' style={{ minHeight: 0 }}>
            {rows.map((r, idx) => <Bar
                key={`${r.other ? 'other' : r.host}-${idx}`}
                row={r}
                max={max}
                color={r.other ? `var(--echarts-series-color-other)` : colors[idx % colors.length] ?? ''}
            />)}
        </Flex>
    )
}
BarChart.displayName = 'BarChart'

export default BarChart