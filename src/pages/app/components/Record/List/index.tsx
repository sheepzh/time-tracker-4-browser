import ScrollList from '@app/components/common/ScrollList'
import { useRemoteValue, useScrollRequest } from '@hooks'
import { tN } from '@i18n'
import uiMessages from '@i18n/message/common/ui'
import { getHost } from "@util/stat"
import { computed, defineComponent, ref } from "vue"
import { queryPage } from "../common"
import BatchDelete from '../components/BatchDelete'
import { useRecord } from "../context"
import Summary from '../Summary'
import Card from './Card'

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

    const selected = ref<number[]>([])
    const selection = computed(() => selected.value.map(idx => data.value[idx]).filter(i => !!i))

    const handleSelectedChange = (val: boolean, idx: number) => {
        const newSelected = selected.value.filter(v => v !== idx)
        val && newSelected.push(idx)
        return selected.value = newSelected
    }

    return () => (
        <div class='flex flex-col gap-2.5'>
            <Summary />
            <div class='flex items-center justify-between p-2.5 bg-fill-light rounded-md'>
                <span class='text-fg-weak'>
                    {tN(uiMessages, {
                        key: msg => msg.nSelected,
                        param: {
                            n: <span class='font-semibold'>{selected.value.length}</span>,
                        },
                    })}
                </span>
                <BatchDelete list={selection.value} onDelete={reset} />
            </div>
            <ScrollList
                minWidth={250}
                end={end.value}
                loadMore={loadMore}
                loading={loading.value}
            >
                {data.value.map((row, idx) => (
                    <Card
                        key={`row-${getHost(row)}-${idx}`}
                        value={row}
                        onSelectedChange={val => handleSelectedChange(val, idx)}
                        onDelete={() => reset()}
                    />
                ))}
            </ScrollList>
        </div>
    )
})

export default _default