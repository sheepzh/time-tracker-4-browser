import { getSitePage } from '@api/sw/site'
import { useScrollRequest } from '@hooks'
import { ScrollList } from '@pages/ui'
import { defineComponent } from 'vue'
import { Batch } from '../Batch'
import { useSiteManage } from '../context'
import { Item } from './Item'

const List = defineComponent<{}>(() => {
    const { filter } = useSiteManage()

    const { data, loadMore, reset, loading, end } = useScrollRequest(async (num, size) => {
        const { query: fuzzyQuery, cateIds, types, host } = filter
        const pagination = await getSitePage({ fuzzyQuery, cateIds, types, host }, { num, size })
        return pagination.list
    }, { resetDeps: () => ({ ...filter }) })

    return () => (
        <ScrollList
            data={data.value}
            loadMore={end.value ? undefined : loadMore}
            loading={loading.value}
            v-slots={{
                default: (row: tt4b.site.SiteInfo) => <Item value={row} onChanged={reset} onDeleted={reset} />,
                batch: (list: tt4b.site.SiteInfo[]) => <Batch list={list} onDone={reset} />,
            }}
        />
    )
})

export default List