import type { RecordQuery } from '@app/router/constants'
import { isOptionalIntArray, isTimeFormat } from '@app/util/types'
import { localReactive, useDayOffset, useProvide, useProvider, useRemoteValue, useRequest } from '@hooks'
import { queryStr, type MakeRouteQuery } from '@pages/util/route'
import { fmtDur } from '@pages/util/time'
import { sum } from '@util/array'
import { StatRange } from '@util/day'
import {
    createObjectGuard, createOptionalGuard, createStringUnionGuard, isBoolean, isOptionalString,
} from 'typescript-guard'
import { ref, watch, type ShallowRef } from "vue"
import { useRoute, useRouter } from "vue-router"
import { queryAll } from './common'
import type { DisplayComponent, RecordFilterOption, RecordSort } from "./types"

type Context = {
    filter: RecordFilterOption
    sort: ShallowRef<RecordSort>
    comp: ShallowRef<DisplayComponent | undefined>
}

const NAMESPACE = 'record'

const isSortProp = createStringUnionGuard<RecordSort['prop']>('date', 'host', 'focus', 'time')
const isSiteMerge = createStringUnionGuard<Exclude<RecordFilterOption['siteMerge'], undefined>>(
    'cate', 'domain', 'group',
)

/**
 * Init the query parameters
 */
function initQuery(filter: RecordFilterOption): RecordSort['prop'] | undefined {
    const route = useRoute()
    const router = useRouter()
    const { q, md, ds, de, mm, sc }: MakeRouteQuery<RecordQuery> = route.query
    // Remove queries
    router.replace({ query: {} })

    // Query
    q && (filter.query = queryStr(q))
    // Date range
    const range = StatRange.parse(queryStr(ds), queryStr(de))
    range && (filter.dateRange = range)
    // Merge method
    if (md && ['true', '1'].includes(queryStr(md))) filter.mergeDate = true
    if (isSiteMerge(mm)) filter.siteMerge = mm

    return isSortProp(sc) ? sc : undefined
}

type CacheValue = Omit<RecordFilterOption, 'dateRange' | 'timeRange' | 'focusRange'>

const isCacheValue = createObjectGuard<CacheValue>({
    query: isOptionalString,
    mergeDate: isBoolean,
    siteMerge: createOptionalGuard(isSiteMerge),
    cateIds: isOptionalIntArray,
    timeFormat: isTimeFormat,
})

export const initRecordContext = () => {
    const { today } = useDayOffset()
    const filter = localReactive<RecordFilterOption, keyof CacheValue>('record_filter', isCacheValue, {
        query: undefined,
        mergeDate: false,
        timeFormat: 'default',
        siteMerge: undefined,
        cateIds: undefined,
    }, { dateRange: today.value.rangeTo(0) })
    const querySort = initQuery(filter)
    watch(today, val => filter.dateRange = val.rangeTo(0), { once: true })
    const sort = ref<RecordSort>({ order: 'descending', prop: querySort ?? 'focus' })
    const comp = ref<DisplayComponent>()

    const context: Context = { filter, sort, comp }
    useProvide<Context>(NAMESPACE, context)

    return context
}

export const useRecord = () => useProvider<Context>(NAMESPACE, 'comp', 'filter', 'sort')

export const useSummary = () => {
    const { filter } = useRecord()
    const remote = useRemoteValue()
    const { data, refresh, loading } = useRequest(async () => {
        const rows = await queryAll(filter, remote.value)
        const visit = sum(rows.map(e => e.time))
        const focus = sum(rows.map(e => e.focus))
        return { visit, focus: fmtDur(focus, { format: filter.timeFormat }) }
    }, { defaultValue: { visit: 0, focus: '0s' } })
    return { data, refresh, loading }
}