import { getSeriesPalette } from "@app/util/echarts"
import { EchartsWrapper } from "@hooks"
import type { ComposeOption, PieSeriesOption, TooltipComponentOption } from "echarts"
import { formatTooltip, rowLabel } from '../common'
import type { TopKRow } from '../types'

type Row = TopKRow & { color?: string }

type EcOption = ComposeOption<
    | PieSeriesOption
    | TooltipComponentOption
>

class Wrapper extends EchartsWrapper<Row[], EcOption> {
    protected override isSizeSensitize: boolean = true
    override generateOption = (rows: Row[]): EcOption => ({
        tooltip: { formatter: formatTooltip },
        series: {
            type: 'pie',
            radius: ['52%', '92%'],
            center: ['50%', '50%'],
            itemStyle: { borderRadius: 2 },
            padAngle: 1,
            color: getSeriesPalette(),
            label: { show: false },
            data: rows.map(row => ({
                name: rowLabel(row),
                value: row.value,
                row,
                itemStyle: { color: row.color },
            })),
        }
    })
}

export default Wrapper
