/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { CategoryFilter, InputFilter } from '@app/components/common/filter'
import { useCategory } from "@app/context"
import { FilterList } from '@app/Layout/Content'
import { t } from '@app/locale'
import { MultiSelect } from '@pages/ui'
import { isSiteType } from '@util/guard'
import { computed, defineComponent, watch } from "vue"
import { ALL_TYPES } from "./common"
import { useSiteManage } from './context'

const Filter = defineComponent<{}>(() => {
    const cate = useCategory()
    const { filter } = useSiteManage()

    const cateDisabled = computed(() => {
        const types = filter.types
        return !!types?.length && !types?.includes?.('normal')
    })
    watch(cateDisabled, () => cateDisabled.value && (filter.cateIds = []))

    watch(cate.all, () => {
        const allCateIds = cate.all.map(c => c.id)
        const newVal = filter.cateIds?.filter(cid => allCateIds.includes(cid))
        // If selected category is deleted, then reset the value
        newVal?.length !== filter.cateIds?.length && (filter.cateIds = newVal)
    })

    return () => (
        <FilterList>
            <InputFilter
                query={filter.query}
                placeholder={`${t(msg => msg.item.host)} / ${t(msg => msg.siteManage.column.alias)}`}
                onSearch={val => filter.query = val}
                class='w-60'
            />
            <MultiSelect
                class='w-50'
                placeholder={t(msg => msg.siteManage.column.type)}
                clearable
                options={ALL_TYPES.map(type => ({ value: type, label: t(msg => msg.shared.site.type[type]) }))}
                modelValue={filter.types ?? []}
                onChange={val => filter.types = val.filter(isSiteType)}
            />
            <CategoryFilter
                disabled={cateDisabled.value}
                modelValue={filter.cateIds}
                onChange={v => filter.cateIds = v}
            />
        </FilterList>
    )
})

export default Filter