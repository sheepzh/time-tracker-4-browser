import { getOtherColor, getSeriesPalette, getTooltipParam } from '@app/util/echarts'
import { EchartsWrapper } from '@hooks'
import { ptFmt } from '@i18n'
import { getPrimaryTextColor, getSecondaryTextColor } from '@pages/styles/variable'
import type { BarSeriesOption, ComposeOption, GridComponentOption, TooltipComponentOption, XAXisComponentOption, YAXisComponentOption } from 'echarts'
import { durText, rowLabel, rowText } from '../common'
import type { TopKRow } from '../types'

type EcOption = ComposeOption<
    | BarSeriesOption
    | GridComponentOption
    | TooltipComponentOption
    | XAXisComponentOption
    | YAXisComponentOption
>

const LABEL_WIDTH = 80
const COLUMN_GAP = 9
const BAR_HEIGHT = 12
const DUR_FONT_WEIGHT = 400, DUR_FONT_SIZE = 11
const PCT_FONT_SIZE = 11

const pctText = ({ percent }: TopKRow) => ptFmt(1).format(percent)

export class Wrapper extends EchartsWrapper<TopKRow[], EcOption> {
    protected override generateOption(rows: TopKRow[]): Awaitable<EcOption> {
        const labels = rows.map(rowLabel)
        const max = Math.max(0, ...rows.filter(r => !r.other).map(r => r.value))
        const [durWidth, pctWidth] = rows.reduce<[number, number]>(([d, p], r) => {
            const dw = this.measureText(durText(r.value), DUR_FONT_SIZE, DUR_FONT_WEIGHT)
            const pw = this.measureText(pctText(r), PCT_FONT_SIZE)
            return [Math.max(d, dw), Math.max(p, pw)]
        }, [0, 0])
        const primaryColor = getPrimaryTextColor()
        const colors = getSeriesPalette()
        const otherColor = getOtherColor()
        return {
            grid: {
                left: LABEL_WIDTH + COLUMN_GAP,
                right: durWidth + 4 + pctWidth + COLUMN_GAP,
                // Can't delete this two
                top: 0, bottom: 0,
            },
            tooltip: {
                trigger: 'item',
                borderWidth: 0,
                formatter: params => {
                    const data = getTooltipParam(params)?.data
                    if (!data || typeof data !== 'object' || !('row' in data)) return ''
                    const row = data.row as unknown as TopKRow
                    return `
                        <div>${rowText(row)}</div>
                        <div style="display: flex; gap: 10px">
                            <b>${durText(row.value)}</b>
                            <span>${pctText(row)}</row>
                        </div>
                    `
                }
            },
            xAxis: {
                type: 'value',
                show: false,
                min: 0, max: max || undefined,
            },
            yAxis: [{
                type: 'category',
                inverse: true,
                data: labels,
                axisLabel: {
                    align: 'left',
                    width: LABEL_WIDTH,
                    overflow: 'truncate',
                    margin: LABEL_WIDTH + COLUMN_GAP,
                    fontSize: 12,
                    color: primaryColor,
                },
                axisLine: { show: false },
                axisTick: { show: false },
            }, {
                type: 'category',
                inverse: true,
                data: labels,
                axisLabel: {
                    align: 'left',
                    margin: COLUMN_GAP,
                    fontSize: 12,
                    formatter: (_, rank: number) => {
                        const row = rows[rank]
                        return row ? `{dur|${durText(row.value)}}{pct|${pctText(row)}}` : ''
                    },
                    rich: {
                        dur: {
                            width: durWidth, align: 'right',
                            fontSize: DUR_FONT_SIZE, fontWeight: DUR_FONT_WEIGHT,
                            color: primaryColor,
                        },
                        pct: {
                            width: pctWidth, align: 'right', padding: [0, 0, 0, 4],
                            fontSize: PCT_FONT_SIZE, color: getSecondaryTextColor(),
                        },
                    },
                },
                axisLine: { show: false },
                axisTick: { show: false },
            }],
            series: {
                type: 'bar',
                barWidth: BAR_HEIGHT,
                data: rows.map((row, idx) => ({
                    value: Math.min(max, row.value),
                    row,
                    itemStyle: {
                        borderRadius: BAR_HEIGHT / 2,
                        color: row.other ? otherColor : colors[idx % colors.length],
                    },
                })),
                color: getSeriesPalette(),
            }
        }
    }
}