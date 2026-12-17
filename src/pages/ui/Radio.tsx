import { computed, defineComponent, inject, provide, useId, type ComputedRef, type InjectionKey } from 'vue'
import type { AttrProps, Size } from './common'

type RadioGroupContext = {
    modelValue: ComputedRef<string | undefined>
    size: ComputedRef<Size>
    name: string
    change: ArgCallback<string>
}

const KEY: InjectionKey<RadioGroupContext> = Symbol('RadioGroup')

type RadioGroupProps = AttrProps & ModelValue<string> & {
    size?: Size
}

export const RadioGroup = defineComponent<RadioGroupProps>((props, { slots }) => {
    provide(KEY, {
        modelValue: computed(() => props.modelValue),
        size: computed(() => props.size ?? 'default'),
        name: useId(),
        change: val => props.onChange?.(val),
    })

    return () => (
        <div
            role='radiogroup'
            class={[
                'ui-radio-group inline-flex flex-wrap items-center p-0.5 rounded-md border border-solid',
                'border-line/80 bg-surface',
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
                class='sr-only'
                name={group?.name}
                value={props.value}
                checked={checked.value}
                onClick={ev => ev.stopPropagation()}
                onChange={() => !checked.value && group?.change(props.value)}
            />
            <span class={[
                'ui-radio-button-inner relative inline-flex items-center justify-center whitespace-nowrap select-none',
                'box-border rounded-[5px] leading-3.5 font-medium transition-all cursor-pointer',
                checked.value ? 'z-1 bg-primary text-white' : 'bg-transparent text-fg hover:text-primary',
                group?.size.value === 'small' && 'px-1.5 py-1 text-xs leading-3.5',
                group?.size.value === 'default' && 'h-8 px-3.75 py-2 text-sm leading-4',
                group?.size.value === 'large' && 'h-10 px-4.75 py-3 text-sm leading-5',
            ]}>
                {slots.default?.()}
            </span>
        </label>
    )
}, { props: ['value'] })