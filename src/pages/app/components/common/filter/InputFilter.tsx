/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { Search } from "@element-plus/icons-vue"
import { useHotKey, useKeyPressed, useShadow, useState } from "@hooks"
import { Enter } from '@pages/icons'
import { Icon, Input, type InputInstance } from '@pages/ui'
import { IS_MAC, IS_MOBILE } from '@util/constant/environment'
import { defineComponent, nextTick, ref, type FunctionalComponent } from "vue"

const SHORTCUT = "K"

const KeyButtonIcon: FunctionalComponent<{ active?: boolean }> = (props, { slots }) => (
    <span class={[
        'inline-flex items-center justify-center box-border h-5.5 min-w-5.5 px-0.5 text-xs leading-5 rounded-md border border-solid transition-all duration-150 select-none',
        props.active ? 'text-primary bg-primary-bg border-primary' : 'text-fg-weak bg-transparent border-line',
    ]}>
        {slots.default?.()}
    </span>
)

type Props = {
    query?: string
    placeholder?: string
    onSearch?: ArgCallback<string>
}

const InputFilter = defineComponent<Props>((props, { attrs }) => {
    const [draft, setDraft, resetDraft] = useShadow(() => props.query ?? '')

    const [focused, setFocused] = useState(false)
    const inputRef = ref<InputInstance>()
    const modifierPressed = useKeyPressed('Meta', 'Control')
    const doSearch = () => {
        const val = draft.value = draft.value.trim()
        props.onSearch?.(val)
    }

    const handleBlur = () => {
        setFocused(false)
        doSearch()
    }

    const handleKeydown = ({ key }: KeyboardEvent) => {
        if (key === 'Enter') {
            doSearch()
        } else if (key === 'Escape') {
            resetDraft()
            inputRef.value?.blur()
        }
    }

    useHotKey(
        ev => (ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === SHORTCUT.toLowerCase(),
        ev => {
            ev.preventDefault()
            inputRef.value?.focus()
            nextTick(() => inputRef.value?.select())
        }
    )

    return () => (
        <Input
            ref={inputRef}
            modelValue={draft.value}
            placeholder={props.placeholder}
            onChange={setDraft}
            onKeydown={handleKeydown}
            onBlur={handleBlur}
            onFocus={() => setFocused(true)}
            class={attrs.class ?? 'w-45'}
            prefixIcon={Search}
            v-slots={{
                suffix: () => !IS_MOBILE && (focused.value
                    ? <Icon><Enter /></Icon>
                    : <div class='flex gap-1 me-0.5 @max-sm:hidden'>
                        <KeyButtonIcon active={modifierPressed.value}>
                            {IS_MAC ? '⌘' : '^'}
                        </KeyButtonIcon>
                        <KeyButtonIcon>{SHORTCUT}</KeyButtonIcon>
                    </div>
                )
            }}
        />
    )
}, { inheritAttrs: false, props: ['query', 'placeholder', 'onSearch'] })

export default InputFilter