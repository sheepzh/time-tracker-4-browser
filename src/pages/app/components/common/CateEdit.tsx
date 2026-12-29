import { sendMsg2Runtime } from '@api/sw/common'
import { useCategory } from '@app/context'
import { t } from '@app/locale'
import { ArrowDown } from '@element-plus/icons-vue'
import { useManualRequest, useState } from '@hooks'
import { Divider, Icon, Input, Popover, Scrollbar, Tag, Typo } from '@pages/ui'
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
            'w-full flex-none box-border leading-normal p-1.5 rounded text-xs cursor-pointer hover:bg-fill-light',
            type === 'active' && 'text-primary font-semibold',
            type === 'creating' && 'text-primary',
        ]}
        onClick={onClick}
    >
        {label}
    </div>
)

const CateEdit = defineComponent<ModelValue<number | undefined> & { select?: boolean }>(props => {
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
            class='min-w-0 max-w-full'
            v-slots={{
                reference: () => props.select
                    ? <div class={[
                        'flex items-center box-border gap-1 w-full min-w-0 px-2.5 text-sm h-8 cursor-pointer border',
                        'border-solid rounded bg-surface transition-colors duration-100 border-line hover:border-primary',
                        visible.value && 'border-primary',
                    ]}>
                        <span class={['flex-1 min-w-0 truncate', notSet.value && 'text-fg-placeholder']}>
                            {name.value}
                        </span>
                        <Icon class={[
                            'flex-none text-fg-placeholder text-xs transition-transform duration-200',
                            visible.value && 'rotate-180'
                        ]}>
                            <ArrowDown />
                        </Icon>
                    </div>
                    : notSet.value
                        ? <Typo class='text-xs cursor-pointer text-fg-placeholder truncate'>{name.value}</Typo>
                        : <Tag size='small' class='cursor-pointer min-w-0 max-w-full'>
                            <span class='truncate'>{name.value}</span>
                        </Tag>,
                default: () => (
                    <div class={['flex flex-col gap-1 w-45', props.select ? 'w-full' : 'w45']}>
                        <Input
                            ref={filterInput}
                            modelValue={query.value}
                            placeholder={t(msg => msg.shared.cate.filterOrCreate)}
                            disabled={creating.value}
                            onChange={setInput}
                            onKeydown={onKeydown}
                        />
                        <Scrollbar direction='vert' class='flex flex-col max-h-55 overflow-hidden mt-1.5 scrollbar-none [&::-webkit-scrollbar]:hidden'>
                            <Option
                                label={cate.nameMap[CATE_NOT_SET_ID]}
                                type={curr.value === CATE_NOT_SET_ID ? 'active' : undefined}
                                onClick={() => select()}
                            />
                            <Divider class='box-border flex-none' />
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
}, { props: ['modelValue', 'onChange', 'select'] })

export default CateEdit