import { t } from '@app/locale'
import { useSiteMerge } from '@hooks'
import { MultiSelect } from '@pages/ui/MultiSelect'
import { truthy } from '@util/lang'
import { createArrayGuard, createStringUnionGuard } from 'typescript-guard'
import { computed, defineComponent } from "vue"
import { useRecord } from "../context"

const isMergeMethod = createArrayGuard(
    createStringUnionGuard<tt4b.stat.MergeMethod>('cate', 'date', 'domain', 'group')
)

const MergeFilterItem = defineComponent<{}>(() => {
    const { filter } = useRecord()
    const siteMergeMethods = useSiteMerge()
    const items = computed<tt4b.stat.MergeMethod[]>(() => ['date', ...siteMergeMethods.value])
    const selected = computed<tt4b.stat.MergeMethod[]>({
        get: () => truthy(filter.mergeDate && 'date', filter.siteMerge),
        set: val => {
            filter.mergeDate = val.includes('date')
            const oldSiteMerge = filter.siteMerge
            const newSiteMerge = siteMergeMethods.value
                .filter(t => val.includes(t))
                .sort(t => oldSiteMerge?.includes(t) ? 1 : -1)[0]
            filter.siteMerge = newSiteMerge
            newSiteMerge && newSiteMerge !== 'cate' && (filter.cateIds = [])
        }
    })

    return () => (
        <MultiSelect
            class='w-50'
            modelValue={selected.value}
            clearable
            onChange={val => isMergeMethod(val) && (selected.value = val)}
            options={items.value.map(value => ({ value, label: t(msg => msg.shared.merge.mergeMethod[value]) }))}
            v-slots={{ prefix: () => t(msg => msg.shared.merge.mergeBy) }}
        />
    )
})

export default MergeFilterItem