import { getSitePage } from '@api/sw/site'
import { useScrollRequest } from '@hooks'
import { ScrollList } from '@pages/ui'
import { defineComponent } from 'vue'
import { useSiteManage } from '../context'
import { DisplayComponent } from '../types'
import Card from './Card'

const List = defineComponent<{}>((_, ctx) => {
    const { filter } = useSiteManage()

    const { data, loadMore, reset, loading, end } = useScrollRequest(async (num, size) => {
        const { query: fuzzyQuery, cateIds, types, host } = filter
        const pagination = await getSitePage({ fuzzyQuery, cateIds, types, host }, { num, size })
        return pagination.list
    }, { resetDeps: () => ({ ...filter }) })

    ctx.expose({
        refresh: reset,
        getSelected: () => [],
    } satisfies DisplayComponent)

    return () => (
        <ScrollList
            data={data.value}
            loadMore={end.value ? undefined : loadMore}
            loading={loading.value}
            v-slots={(row: tt4b.site.SiteInfo) => <Card value={row} onChanged={reset} onDeleted={reset} />}
        />
    )
})

export default List