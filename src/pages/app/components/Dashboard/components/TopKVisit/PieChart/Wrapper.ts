import { t } from '@app/locale'
import { getSeriesPalette, getTooltipParam, tooltipDot } from "@app/util/echarts"
import { EchartsWrapper } from "@hooks"
import { getPrimaryTextColor } from '@pages/styles/variable'
import { generateSiteLabel } from '@util/site'
import type { ComposeOption, GridComponentOption, PieSeriesOption, TooltipComponentOption } from "echarts"
import type { TopKRow } from '../types'

type EcOption = ComposeOption<
    | PieSeriesOption
    | GridComponentOption
    | TooltipComponentOption
>

class Wrapper extends EchartsWrapper<TopKRow[], EcOption> {
    protected override isSizeSensitize: boolean = true
    override generateOption = (data: TopKRow[]): EcOption => ({
        tooltip: {
            show: true,
            borderWidth: 0,
            formatter(params) {
                const param = getTooltipParam(params)
                if (!param) return ''
                const { color, data } = param
                const row = data as TopKRow
                const label = row.other
                    ? t(msg => msg.dashboard.topK.other, { count: row.count })
                    : generateSiteLabel(row.host, row.alias)
                return `${tooltipDot(color)} ${label}<br/><b>${row.value}</b>`
            }
        },
        series: {
            top: '10%',
            height: '90%',
            name: 'TopK',
            type: 'pie',
            radius: [20, 80],
            center: ['50%', '50%'],
            roseType: 'area',
            color: getSeriesPalette(),
            itemStyle: { borderRadius: 4 },
            label: { color: getPrimaryTextColor() },
            data,
        }
    })
}

export default Wrapper
