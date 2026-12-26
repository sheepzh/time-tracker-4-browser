import type { RecordQuery } from '@app/router/constants'
import { isOptionalIntArray, isTimeFormat } from '@app/util/types'
import { localReactive, useDayOffset, useProvide, useProvider } from '@hooks'
import { queryStr, type MakeRouteQuery } from '@pages/util/route'
import { DayRange } from '@util/day'
import {
    createObjectGuard, createOptionalGuard, createStringUnionGuard, isBoolean, isOptionalString,
} from 'typescript-guard'
import { ref, watch, type ShallowRef } from "vue"
import { useRoute, useRouter } from "vue-router"
import type { RecordFilter, RecordSort } from "./types"

type Context = {
    filter: RecordFilter
    sort: ShallowRef<RecordSort>
}

const NAMESPACE = 'record'

const isSortProp = createStringUnionGuard<RecordSort['prop']>('date', 'host', 'focus', 'time')
const isSiteMerge = createStringUnionGuard<Exclude<RecordFilter['siteMerge'], undefined>>(
    'cate', 'domain', 'group',
)

/**
 * Init the query parameters
 */
function initQuery(filter: RecordFilter): RecordSort['prop'] | undefined {
    const route = useRoute()
    const router = useRouter()
    const { q, md, ds, de, mm, sc }: MakeRouteQuery<RecordQuery> = route.query
    // Remove queries
    router.replace({ query: {} })

    // Query
    q && (filter.query = queryStr(q))
    // Date range
    const range = DayRange.parse(queryStr(ds), queryStr(de))
    range && (filter.dateRange = range)
    // Merge method
    if (md && ['true', '1'].includes(queryStr(md))) filter.mergeDate = true
    if (isSiteMerge(mm)) filter.siteMerge = mm

    return isSortProp(sc) ? sc : undefined
}

type CacheValue = Omit<RecordFilter, 'dateRange' | 'timeRange' | 'focusRange'>

const isCacheValue = createObjectGuard<CacheValue>({
    query: isOptionalString,
    mergeDate: isBoolean,
    siteMerge: createOptionalGuard(isSiteMerge),
    cateIds: isOptionalIntArray,
    timeFormat: isTimeFormat,
})

export const initRecordContext = () => {
    const { today } = useDayOffset()
    const filter = localReactive<RecordFilter, keyof CacheValue>('record_filter', isCacheValue, {
        query: undefined,
        mergeDate: false,
        timeFormat: 'default',
        siteMerge: undefined,
        cateIds: undefined,
    }, { dateRange: today.value.rangeTo(0) })
    const querySort = initQuery(filter)
    watch(today, val => filter.dateRange = val.rangeTo(0), { once: true })
    const sort = ref<RecordSort>({ order: 'DESC', prop: querySort ?? 'focus' })

    useProvide<Context>(NAMESPACE, { filter, sort })
}

export const useRecord = () => useProvider<Context>(NAMESPACE, 'filter', 'sort')
