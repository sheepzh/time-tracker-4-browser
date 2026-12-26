import { sendMsg2Runtime } from '@api/sw/common'
import { useCategory } from '@app/context'
import { t } from '@app/locale'
import { useManualRequest, useState } from '@hooks'
import { Divider, Input, Scrollbar, Tag, Typo } from '@pages/ui'
import { Popover } from '@pages/ui/Popover'
import { CATE_NOT_SET_ID } from '@util/site'
import { type InputInstance } from 'element-plus'
import { computed, defineComponent, nextTick, ref, toRef, watch, type FunctionalComponent } from 'vue'

type OptionProps = {
    label?: string
    type?: 'active' | 'creating'
    onClick?: NoArgCallback
}
const Option: FunctionalComponent<OptionProps> = ({ onClick, label, type }) => (
    <div
        class={[
            'w-40 flex-none box-border rounded text-xs leading-2 cursor-pointer truncate hover:bg-fill-light text-wrap',
            type === 'active' && 'text-primary font-semibold',
            type === 'creating' && 'text-primary',
        ]}
        onClick={onClick}
    >
        {label}
    </div>
)

const CateEdit = defineComponent<ModelValue<number | undefined>>(props => {
    const curr = toRef(props, 'modelValue', CATE_NOT_SET_ID)
    const cate = useCategory()
    const visible = ref(false)
    const name = computed(() => cate.nameMap[curr.value])
    const notSet = computed(() => curr.value === CATE_NOT_SET_ID)

    const filterInput = ref<InputInstance>()
    const [input, setInput] = useState<string>('')
    const newName = computed(() => input.value.trim())
    const query = computed(() => newName.value.toLowerCase())
    const options = computed(() => cate.all.filter(c => !query.value || c.name.toLowerCase().includes(query.value)))
    const duplicated = computed(() => newName.value && cate.all.some(c => c.name === newName.value))
    const canCreate = computed(() => newName.value && !duplicated.value)

    watch(visible, v => v && nextTick(() => filterInput.value?.focus()), { immediate: true })

    const select = (id?: number) => {
        props.onChange?.(id === CATE_NOT_SET_ID ? undefined : id)
        visible.value = false
    }

    const { refresh: onCreate, loading: creating } = useManualRequest(
        async (name: string) => sendMsg2Runtime('cate.add', name), {
        onSuccess: ({ id }) => {
            cate.refresh()
            select(id)
        },
    })

    const onKeydown = (ev: KeyboardEvent) => {
        if (ev.key === 'Enter') {
            ev.preventDefault()
            if (!query.value) return
            if (canCreate.value) return onCreate(newName.value)
            const first = options.value[0]
            first && select(first.id)
        } else if (ev.key === 'Escape') {
            visible.value = false
        }
    }

    return () => (
        <Popover
            visible={visible.value}
            onChange={val => visible.value = val}
            placement='bottom'
            class='min-w-0 max-w-full'
            v-slots={{
                reference: () => notSet.value
                    ? <Typo class='text-xs cursor-pointer text-fg-placeholder truncate'>{name.value}</Typo>
                    : <Tag size='small' class='cursor-pointer min-w-0 max-w-full'>
                        <span class='truncate'>{name.value}</span>
                    </Tag>,
                default: () => (
                    <div class='flex flex-col gap-1 w-45'>
                        <Input
                            ref={filterInput}
                            modelValue={query.value}
                            placeholder={t(msg => msg.shared.cate.filterOrCreate)}
                            disabled={creating.value}
                            onChange={setInput}
                            onKeydown={onKeydown}
                        />
                        <Scrollbar direction='vert' class='flex flex-col max-h-55 overflow-hidden mt-1.5'>
                            <Option
                                label={cate.nameMap[CATE_NOT_SET_ID]}
                                type={curr.value === CATE_NOT_SET_ID ? 'active' : undefined}
                                onClick={() => select()}
                            />
                            <Divider class='px-2 box-border flex-none' />
                            {options.value.map(({ id, name }) => (
                                <Option
                                    key={id}
                                    label={name}
                                    type={curr.value === id ? 'active' : undefined}
                                    onClick={() => select(id)}
                                />
                            ))}
                            <Option
                                v-show={canCreate.value}
                                label={newName.value}
                                type='creating'
                                onClick={() => onCreate(newName.value)}
                            />
                        </Scrollbar>
                    </div>
                )
            }}
        />
    )
}, { props: ['modelValue', 'onChange'] })

export default CateEdit