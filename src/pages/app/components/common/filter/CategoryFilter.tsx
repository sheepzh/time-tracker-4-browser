import { useCategory } from "@app/context"
import { t } from "@app/locale"
import { MultiSelect } from '@pages/ui/MultiSelect'
import { CATE_NOT_SET_ID } from "@util/site"
import { isNumber } from 'typescript-guard'
import { computed, defineComponent } from "vue"

type Props = ModelValue<number[] | undefined> & {
    disabled?: boolean
}

const CategoryFilter = defineComponent<Props>(props => {
    const cate = useCategory()

    const options = computed(() => [
        ...cate.all.map(c => ({ value: c.id, label: c.name })),
        { value: CATE_NOT_SET_ID, label: t(msg => msg.shared.cate.notSet) },
    ])

    return () => (
        <MultiSelect
            class='w-50'
            modelValue={props.modelValue ?? []}
            onChange={val => props.onChange?.(val.filter(isNumber))}
            clearable
            disabled={props.disabled}
            placeholder={t(msg => msg.siteManage.column.cate)}
            options={options.value}
        />
    )
}, { props: ['modelValue', 'onChange', 'disabled'] })

export default CategoryFilter