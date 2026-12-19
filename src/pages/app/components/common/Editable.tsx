/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { Check, Close, Edit } from "@element-plus/icons-vue"
import { useShadow, useSwitch } from "@hooks"
import { Flex } from '@pages/components'
import { Icon } from '@pages/ui'
import { ElButton, ElInput, InputInstance } from "element-plus"
import { defineComponent, nextTick, ref, type StyleValue, toRef, useSlots } from "vue"

type Props = {
    modelValue: string | undefined
    initialValue?: string | (() => (Awaitable<string | undefined>))
    onChange?: (newVal: string | undefined) => void
}

/**
 * @since 0.7.1
 */
const Editable = defineComponent<Props>(props => {
    const [editing, openEditing, closeEditing] = useSwitch(false)
    const originVal = toRef(props, 'modelValue')
    const [inputVal, setInputVal, refreshInputVal] = useShadow(originVal)
    const input = ref<InputInstance>()
    const handleKeydown = ({ key }: KeyboardEvent) => {
        key === 'Enter' && handleSave()
        key === 'Escape' && handleCancel()
    }
    const handleCancel = () => {
        closeEditing()
        refreshInputVal()
    }
    const handleSave = () => {
        closeEditing()
        props.onChange?.(inputVal.value?.trim())
    }

    const resetWithInitial = async () => {
        const initial = props.initialValue
        if (typeof initial === 'string') {
            setInputVal(initial)
        } else if (typeof initial === 'function') {
            const initialValue = await initial()
            setInputVal(initialValue)
        }
    }

    const handleEdit = () => {
        openEditing()
        resetWithInitial()
        nextTick(() => input.value?.focus?.())
    }
    const { label: labelSlot } = useSlots()
    return () => editing.value
        ? <ElInput
            size="small"
            ref={input}
            modelValue={inputVal.value}
            onInput={val => inputVal.value = val?.trimStart()}
            onKeydown={ev => handleKeydown(ev as KeyboardEvent)}
            v-slots={{
                append: () => <>
                    <ElButton
                        icon={Close}
                        onClick={handleCancel}
                        style={{ marginInline: 0, paddingInline: '2px 4px' } satisfies StyleValue}
                    />
                    <ElButton
                        icon={Check}
                        onClick={handleSave}
                        style={{ marginInline: 0, paddingInline: '4px 2px' } satisfies StyleValue}
                    />
                </>
            }}
        />
        : <Flex justify="center" gap={4}>
            {labelSlot
                ? labelSlot(inputVal.value)
                : inputVal.value && <span style={{ minWidth: 0, wordBreak: 'break-all' }}>{inputVal.value}</span>}
            <Flex align="center" wrap="wrap" shrink={0} paddingTop={2} onClick={handleEdit}>
                <Icon class='cursor-pointer leading-4.25!'>
                    <Edit />
                </Icon>
            </Flex>
        </Flex>
}, { props: ['initialValue', 'modelValue', 'onChange'] })

export default Editable