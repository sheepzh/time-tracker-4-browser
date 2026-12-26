import { computed, defineComponent, inject, provide, toRef, useId, type InjectionKey, type Ref } from 'vue'
import type { AttrProps } from './utils/common'

type RadioSize = 'small' | 'default'

type RadioGroupContext = {
    modelValue: Ref<string | undefined>
    size: Ref<RadioSize>
    name: string
    change: ArgCallback<string>
}

const KEY: InjectionKey<RadioGroupContext> = Symbol('RadioGroup')

type RadioGroupProps = AttrProps & ModelValue<string> & {
    size?: RadioSize
}

export const RadioGroup = defineComponent<RadioGroupProps>((props, { slots }) => {
    const size = toRef(props, 'size', 'default')
    provide(KEY, {
        modelValue: computed(() => props.modelValue),
        size,
        name: useId(),
        change: val => props.onChange?.(val),
    })

    return () => (
        <div
            role='radiogroup'
            class={[
                'ui-radio-group inline-flex flex-nowrap items-stretch box-border p-0.5 rounded border border-solid',
                'border-line bg-surface transition-colors duration-100 hover:border-primary',
                size.value === 'small' && 'h-6',
                size.value === 'default' && 'h-8',
            ]}
        >
            {slots.default?.()}
        </div>
    )
}, { props: ['modelValue', 'onChange', 'size'] })

export const RadioButton = defineComponent<AttrProps & { value: string }>((props, { slots }) => {
    const group = inject(KEY, undefined)
    const checked = computed(() => props.value === group?.modelValue.value)
    return () => (
        <label class='ui-radio-button relative inline-flex align-middle'>
            <input
                type='radio'
                class='peer sr-only'
                name={group?.name}
                value={props.value}
                checked={checked.value}
                onClick={ev => ev.stopPropagation()}
                onChange={() => !checked.value && group?.change(props.value)}
            />
            <span class={[
                'ui-radio-button-inner relative inline-flex items-center justify-center whitespace-nowrap select-none',
                'box-border h-full rounded-xs leading-3.5 font-medium transition-colors cursor-pointer',
                'peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-primary peer-focus-visible:-outline-offset-2',
                checked.value ? 'z-1 bg-primary text-white' : 'bg-transparent text-fg hover:text-primary',
                group?.size.value === 'small' && 'px-1.5 text-xs leading-3.5',
                group?.size.value === 'default' && 'px-2.5 text-sm leading-4',
            ]}>
                {slots.default?.()}
            </span>
        </label>
    )
}, { props: ['value'] })