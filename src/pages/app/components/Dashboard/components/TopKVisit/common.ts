import { t } from '@app/locale'
import { fmtDur } from '@pages/util/time'
import { generateSiteLabel } from '@util/site'
import type { TopKRow } from './types'

export const rowLabel = (r: TopKRow) => r.other
    ? t(msg => msg.dashboard.topK.other, { count: r.count })
    : r.alias ?? r.host

export const rowText = (r: TopKRow) => r.other
    ? t(msg => msg.dashboard.topK.other, { count: r.count })
    : generateSiteLabel(r.host, r.alias)

export const durText = (mill: number) => fmtDur(mill, { format: 'auto', fraction: 0 })
