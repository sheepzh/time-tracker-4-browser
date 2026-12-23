import { CircleClose, Hide, View } from '@element-plus/icons-vue'
import { useSwitch } from '@hooks'
import { computed, defineComponent, h, inject, nextTick, ref, toRef, type ClassValue, type Component } from 'vue'
import { Icon } from './Icon'
import type { AttrProps } from './utils/common'
import { FORM_ITEM_ERROR } from './utils/form'

type InputProps = AttrProps & ModelValue<string> & {
    password?: boolean
    size?: 'small' | 'default'
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    maxlength?: number
    clearable?: boolean
    showPassword?: boolean
    prefixIcon?: Component
    wrapperClass?: ClassValue
    onClear?: NoArgCallback
    onFocus?: ArgCallback<FocusEvent>
    onBlur?: ArgCallback<FocusEvent>
    onKeydown?: ArgCallback<KeyboardEvent>
}

export type InputInstance = {
    focus: NoArgCallback
    blur: NoArgCallback
    select: NoArgCallback
}

export const Input = defineComponent<InputProps>((props, { slots, attrs: { class: cls, style: _, ...attrs }, expose }) => {
    const text = toRef(props, 'modelValue', '')
    const size = toRef(props, 'size', 'default')
    const formItemError = inject(FORM_ITEM_ERROR, undefined)
    const inputRef = ref<HTMLInputElement>()
    const [composing, startComposing, endComposing] = useSwitch(false)

    const clearable = computed(() => !!text.value && !!props.clearable && !props.disabled && !props.readonly)
    const pswEnabled = computed(() => !!props.password && !!props.showPassword && !props.disabled)
    const pswVisible = ref(false)


    const onInput = ({ target }: Event) => {
        if (composing.value || !(target instanceof HTMLInputElement)) return
        const val = target.value
        props.onChange?.(val)
        nextTick(() => {
            const el = inputRef.value
            if (!el || composing.value) return
            if (el.value !== text.value) el.value = text.value
        })
    }

    const onCompositionEnd = (ev: CompositionEvent) => {
        endComposing()
        onInput(ev)
    }

    expose({
        focus: () => inputRef.value?.focus(),
        blur: () => inputRef.value?.blur(),
        select: () => inputRef.value?.select(),
    } satisfies InputInstance)

    return () => (
        <div
            class={[
                'ui-input group flex items-stretch min-w-0 h-fit',
                cls ?? 'w-full',
                props.disabled && 'cursor-not-allowed',
            ]}
        >
            <div class={[
                'flex flex-1 items-center box-border gap-1 min-w-0 border border-solid rounded transition-colors duration-100',
                props.size === 'small' && 'min-h-6 px-2 text-xs',
                props.size === 'default' && 'min-h-8 px-2.5 text-sm',
                props.disabled
                    ? 'border-line-lighter bg-fill-light'
                    : formItemError?.value
                        ? 'border-danger bg-surface'
                        : 'border-line bg-surface hover:border-primary focus-within:border-primary',
                slots.append && 'rounded-e-none',
                props.wrapperClass,
            ]}>
                {(slots.prefix || props.prefixIcon) && (
                    <span class='inline-flex flex-none items-center gap-1 text-fg-placeholder'>
                        {slots.prefix?.()}
                        {props.prefixIcon && <Icon>{h(props.prefixIcon)}</Icon>}
                    </span>
                )}
                <input
                    {...attrs}
                    ref={inputRef}
                    class={[
                        'min-w-0 flex-1 m-0 p-0 border-0 outline-none bg-transparent font-[inherit] text-start text-fg',
                        'placeholder:text-fg-placeholder disabled:text-fg-disabled disabled:cursor-not-allowed disabled:placeholder:text-fg-disabled cursor-[inherit]',
                    ]}
                    type={props.password && !(pswEnabled.value && pswVisible.value) ? 'password' : 'text'}
                    maxlength={props.maxlength}
                    disabled={props.disabled}
                    readonly={props.readonly}
                    placeholder={props.placeholder}
                    autocomplete='off'
                    value={text.value}
                    onInput={onInput}
                    onKeydown={props.onKeydown}
                    onFocus={props.onFocus}
                    onBlur={props.onBlur}
                    onCompositionstart={startComposing}
                    onCompositionend={onCompositionEnd}
                />
                {(slots.suffix || clearable.value || pswEnabled.value) && (
                    <span class={[
                        'inline-flex flex-none items-center gap-1 text-fg-placeholder',
                        size.value === 'small' && 'text-xs',
                        size.value === 'default' && 'text-sm',
                    ]}>
                        {clearable.value && <span
                            class={[
                                'inline-flex items-center cursor-pointer transition-colors hover:text-fg-weak invisible',
                                text.value && 'group-focus-within:visible group-hover:visible',
                            ]}
                            onMousedown={ev => ev.preventDefault()}
                            onClick={() => props.onChange?.('')}
                        >
                            <Icon><CircleClose /></Icon>
                        </span>}
                        {slots.suffix?.()}
                        {pswEnabled.value && <span
                            class={[
                                'inline-flex items-center cursor-pointer transition-colors hover:text-fg-weak',
                                text.value && 'invisible',
                            ]}
                            onMousedown={ev => ev.preventDefault()}
                            onMouseup={ev => ev.preventDefault()}
                            onClick={() => pswVisible.value = !pswVisible.value}
                        >
                            <Icon>{pswVisible.value ? <View /> : <Hide />}</Icon>
                        </span>}
                    </span>
                )}
            </div>
            {slots.append && <div
                class={[
                    'inline-flex flex-none items-center justify-center box-border whitespace-nowrap px-5',
                    'bg-fill-light text-fg-weak border-0 border-e border-t border-b border-solid border-line rounded-e',
                ]}
            >
                {slots.append()}
            </div>}
        </div>
    )
})