import { sendMsg2Runtime } from '@api/sw/common'
import { useCategory } from '@app/context'
import { t } from '@app/locale'
import { css } from '@emotion/css'
import { useManualRequest, useState } from '@hooks'
import { Box, Flex } from '@pages/components'
import { CATE_NOT_SET_ID } from '@util/site'
import { ElDivider, ElInput, ElPopover, ElTag, type InputInstance } from 'element-plus'
import { computed, defineComponent, nextTick, ref, toRef, watch, type FunctionalComponent } from 'vue'

const OPTION_STYLES = {
    normal: css`
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        &:hover {
            background-color: var(--el-fill-color-light);
        }
    `,
    active: css`
        color: var(--el-color-primary);
        font-weight: 600;
    `,
    creating: css`
        color: var(--el-color-primary);
    `
}

type OptionProps = {
    label?: string
    type?: 'active' | 'creating'
    onClick?: NoArgCallback
}
const Option: FunctionalComponent<OptionProps> = ({ onClick, label, type }) => (
    <Box
        padding='5px 10px' borderRadius={4} fontSize='base' lineHeight={20} cursor='pointer'
        class={[OPTION_STYLES.normal, type && OPTION_STYLES[type]]}
        onClick={onClick}
    >
        {label}
    </Box>
)

const CateEdit = defineComponent<ModelValue<number | undefined>>(props => {
    const curr = toRef(props, 'modelValue', CATE_NOT_SET_ID)
    const cate = useCategory()
    const visible = ref(false)
    const name = computed(() => cate.nameMap[props.modelValue ?? CATE_NOT_SET_ID])
    const notSet = computed(() => props.modelValue === undefined || props.modelValue === CATE_NOT_SET_ID)

    const filterInput = ref<InputInstance>()
    const [input, setInput] = useState<string>()
    const newName = computed(() => input.value?.trim() ?? '')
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
        <ElPopover
            visible={visible.value}
            onUpdate:visible={val => visible.value = val}
            trigger='click'
            placement='bottom'
            width='auto'
            v-slots={{
                reference: () => (
                    <ElTag
                        size='small'
                        type={notSet.value ? 'info' : undefined}
                        style={{ cursor: 'pointer' }}
                    >
                        {name.value}
                    </ElTag>
                ),
                default: () => (
                    <Flex column gap={4} width={180}>
                        <ElInput
                            ref={filterInput}
                            modelValue={query.value}
                            placeholder={t(msg => msg.shared.cate.filterOrCreate)}
                            disabled={creating.value}
                            onInput={setInput}
                            onKeydown={ev => ev instanceof KeyboardEvent && onKeydown(ev)}
                        />
                        <Flex column style={{ maxHeight: '220px', overflowY: 'auto', marginTop: '6px' }}>
                            <Option
                                label={cate.nameMap[CATE_NOT_SET_ID]}
                                type={curr.value === CATE_NOT_SET_ID ? 'active' : undefined}
                                onClick={() => select()}
                            />
                            <ElDivider style={{ marginBlock: '1px' }} />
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
                        </Flex>
                    </Flex>
                )
            }}
        />
    )
}, { props: ['modelValue', 'onChange'] })

export default CateEdit