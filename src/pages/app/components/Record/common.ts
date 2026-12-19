import {
    deleteSiteStatByGroup, deleteSiteStatByHost, getCateStatPage, getGroupStatPage, getSiteStatPage, listCateStats,
    listGroupStats, listSiteStats,
} from "@api/sw/stat"
import { t } from '@app/locale'
import { cvt2LocaleDate } from '@pages/util/time'
import type { StatRange } from '@util/day'
import { getGroupName, isGroup, isSite } from "@util/stat"
import type { RecordFilterOption, RecordSort } from "./types"

type DeleteScope = StatRange | 'all' | 'row'

export const detectScope = ({ mergeDate, dateRange }: RecordFilterOption): DeleteScope =>
    mergeDate ? (dateRange ?? 'all') : 'row'

export function computeDeleteConfirmMsg(row: tt4b.stat.Row, filterOption: RecordFilterOption, groupMap: Record<number, chrome.tabGroups.TabGroup>): string {
    let url: string
    if (isGroup(row)) {
        url = getGroupName(groupMap, row)
    } else if (isSite(row)) {
        url = row.siteKey.host
    } else {
        url = 'NaN'
    }
    const scope = detectScope(filterOption)
    if (scope === 'all') return t(msg => msg.item.operation.deleteConfirmMsgAll, { url })
    const date = cvt2LocaleDate(scope === 'row' ? row.date : scope)
    return t(msg => msg.item.operation.deleteConfirmMsg, { url, date })
}

export async function handleDelete(row: tt4b.stat.Row, filterOption: RecordFilterOption) {
    const scope = detectScope(filterOption)
    if (scope === 'row') {
        // Delete one day
        const { date } = row
        isSite(row) && date && await deleteSiteStatByHost(row.siteKey.host, date)
        isGroup(row) && date && await deleteSiteStatByGroup(row.groupKey, date)
        return
    }
    // Delete by range or all
    const range = scope === 'all' ? undefined : scope.toRangeStr()
    isSite(row) && await deleteSiteStatByHost(row.siteKey.host, range)
    isGroup(row) && await deleteSiteStatByGroup(row.groupKey, range)
}

const cvtOrderDir = (order?: RecordSort['order']): tt4b.common.SortDirection | undefined => {
    if (order === 'ascending') return 'ASC'
    else if (order === 'descending') return 'DESC'
    else return undefined
}

const cvt2GroupQuery = (
    { query, mergeDate, dateRange: date, focusRange, timeRange }: RecordFilterOption,
    sort?: RecordSort,
): tt4b.stat.GroupQuery => ({
    date: date?.toRangeStr(), mergeDate, query,
    sortKey: sort?.prop !== 'host' ? sort?.prop : undefined,
    sortDirection: cvtOrderDir(sort?.order),
    focusRange, timeRange,
})

const cvt2SiteQuery = (
    { dateRange: date, mergeDate, siteMerge, query, cateIds, focusRange, timeRange }: RecordFilterOption,
    sort?: RecordSort,
): Omit<tt4b.stat.SiteQuery, 'remote'> => ({
    date: date?.toRangeStr(), mergeDate,
    mergeHost: siteMerge === 'domain',
    query, cateIds,
    virtual: true,
    sortKey: sort?.prop,
    sortDirection: cvtOrderDir(sort?.order),
    focusRange, timeRange,
})

const cvt2CateQuery = (
    { dateRange: date, mergeDate, query, cateIds, focusRange, timeRange }: RecordFilterOption,
    sort?: RecordSort,
): Omit<tt4b.stat.CateQuery, 'remote'> => ({
    date: date?.toRangeStr(), mergeDate, query, cateIds,
    sortKey: sort?.prop !== 'host' ? sort?.prop : undefined,
    sortDirection: cvtOrderDir(sort?.order),
    focusRange, timeRange,
})

export const queryPage = async (
    filter: RecordFilterOption,
    sort: RecordSort,
    page: tt4b.common.PageQuery,
    remote: boolean,
): Promise<tt4b.common.PageResult<tt4b.stat.Row>> => {
    const { siteMerge } = filter
    if (siteMerge === 'group') {
        return await getGroupStatPage({ ...cvt2GroupQuery(filter, sort), ...page })
    } else if (siteMerge === 'cate') {
        return await getCateStatPage({ ...cvt2CateQuery(filter, sort), ...page, remote })
    } else {
        return await getSiteStatPage({ ...cvt2SiteQuery(filter, sort), ...page, remote })
    }
}

export const queryAll = async (
    filter: RecordFilterOption, remote: boolean, sort?: RecordSort
): Promise<tt4b.stat.Row[]> => {
    const { siteMerge } = filter
    if (siteMerge === 'group') {
        return await listGroupStats(cvt2GroupQuery(filter, sort))
    } else if (siteMerge === 'cate') {
        return await listCateStats({ ...cvt2CateQuery(filter, sort), remote })
    } else {
        return await listSiteStats({ ...cvt2SiteQuery(filter, sort), remote })
    }
}