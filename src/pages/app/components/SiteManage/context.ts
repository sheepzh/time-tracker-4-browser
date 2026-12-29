import { localReactive, useProvide, useProvider } from '@hooks'
import { queryStr } from '@pages/util/route'
import { isOptionalIntArray } from '@util/guard'
import { createObjectGuard } from 'typescript-guard'
import { useRoute } from 'vue-router'

type FilterOption = {
    host?: string
    query?: string
    types?: tt4b.site.Type[]
    cateIds?: number[]
}

type CacheValue = Pick<FilterOption, 'cateIds'>
const isCacheValue = createObjectGuard<CacheValue>({ cateIds: isOptionalIntArray })

type Context = {
    filter: FilterOption
}

const NAMESPACE = 'site-manage'

export const initSiteManage = () => {
    const { host } = useRoute().query
    const filter = localReactive<FilterOption, keyof CacheValue>('site-manage-filter',
        isCacheValue, { cateIds: undefined }, { host: queryStr(host) }
    )

    useProvide<Context>(NAMESPACE, { filter })
}

export const useSiteManage = () => useProvider<Context, 'filter'>(NAMESPACE, 'filter')