import { t } from '@app/locale'
import type { TopKRow } from './types'

export const rowLabel = (r: TopKRow) => r.other
    ? t(msg => msg.dashboard.topK.other, { count: r.count })
    : r.alias ?? r.host