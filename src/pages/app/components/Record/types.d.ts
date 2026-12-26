import type { TableSort } from '@pages/ui/Table'
import type { DayRange } from '@util/day'

export type RecordSort = TableSort<tt4b.core.Dimension | 'host' | 'date'>

export type SiteMerge = Exclude<tt4b.stat.MergeMethod, 'date'>

export type RecordFilterOption = {
    query?: string
    dateRange: DayRange | undefined
    mergeDate: boolean
    siteMerge?: SiteMerge
    cateIds?: number[]
    /**
     * @since 1.1.7
     */
    timeFormat: tt4b.ui.TimeFormat
    /**
     * @since 4.4.2
     */
    focusRange?: Tuple<number | undefined, 2>
    timeRange?: Tuple<number | undefined, 2>
}