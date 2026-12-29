import { useRemoteValue, useScrollRequest } from '@hooks'
import { ScrollList } from '@pages/ui'
import { defineComponent } from "vue"
import { queryPage } from "../common"
import BatchDelete from '../components/BatchDelete'
import { useRecord } from "../context"
import Summary from '../Summary'
import { Item } from './Item'

const _default = defineComponent<{}>(() => {
    const { filter } = useRecord()
    const remote = useRemoteValue()
    const { data, loading, loadMore, end, reset } = useScrollRequest(async (num, size) => {
        const pagination = await queryPage(
            filter,
            { order: 'DESC', prop: 'focus' },
            { num, size },
            remote.value,
        )
        return pagination.list
    }, { resetDeps: [() => ({ ...filter }), remote] })

    return () => (
        <div class='flex flex-col gap-2.5'>
            <Summary />
            <ScrollList
                data={data.value}
                loading={loading.value}
                loadMore={end.value ? undefined : loadMore}
                class='grid-cols-[repeat(auto-fill,minmax(250px,1fr))]'
                v-slots={{
                    default: (item: tt4b.stat.Row) => <Item value={item} onDelete={reset} />,
                    batch: (list: tt4b.stat.Row[]) => <BatchDelete list={list} onDelete={reset} />,
                }}
            />
        </div>
    )
})

export default _default