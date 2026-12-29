/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { Check, Close, Edit } from "@element-plus/icons-vue"
import { useShadow, useSwitch } from "@hooks"
import { Button, Input } from '@pages/ui'
import { stopPropagationAfter } from '@util/document'
import { InputInstance } from "element-plus"
import { defineComponent, nextTick, ref, toRef } from "vue"

type Props = ModelValue<string | undefined> & {
    initialValue?: string | (() => (Awaitable<string | undefined>))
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

    return () => editing.value
        ? <Input
            size="small"
            class='w-full min-w-0'
            ref={input}
            modelValue={inputVal.value ?? ''}
            onChange={val => inputVal.value = val.trimStart()}
            onKeydown={handleKeydown}
            v-slots={{
                suffix: () => <>
                    <Button icon={Close} size='small' effect='link' onClick={handleCancel} />
                    <Button icon={Check} size='small' effect='link' onClick={handleSave} />
                </>
            }}
        />
        : <span class='min-w-0 wrap-break-word text-center'>
            {inputVal.value}
            <Button
                icon={Edit}
                size='small'
                effect='link'
                class='ms-px translate-y-[-0.1em]'
                onClick={ev => stopPropagationAfter(ev, handleEdit)}
            />
        </span>
}, { props: ['initialValue', 'modelValue', 'onChange'] })

export default Editable