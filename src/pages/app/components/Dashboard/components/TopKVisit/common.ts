import { ptFmt, t } from '@app/locale'
import { getTooltipParam, tooltipDot } from '@app/util/echarts'
import { fmtDur } from '@pages/util/time'
import { generateSiteLabel } from '@util/site'
import type { TopLevelFormatterParams } from 'echarts/types/dist/shared'
import type { TopKRow } from './types'

export const rowLabel = (r: TopKRow) => r.other
    ? t(msg => msg.dashboard.topK.other, { count: r.count })
    : r.alias ?? r.host

export const rowText = (r: TopKRow) => r.other
    ? t(msg => msg.dashboard.topK.other, { count: r.count })
    : generateSiteLabel(r.host, r.alias)

export const durText = (mill: number) => fmtDur(mill, { format: 'auto', fraction: 0 })

export const pctText = ({ percent }: TopKRow) => ptFmt(1).format(percent)

export function formatTooltip(params: TopLevelFormatterParams) {
    const { data, color } = getTooltipParam(params) ?? {}
    if (!data || typeof data !== 'object' || !('row' in data)) return ''
    const row = data.row as unknown as TopKRow
    return `
        <div>${rowText(row)}</div>
        <div style="display: flex; gap: 6px; align-items: center;">
            ${tooltipDot(color)}
            <b>${durText(row.value)}</b>
            <span>${pctText(row)}</span>
        </div>
    `
}