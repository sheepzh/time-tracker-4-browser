import { computed, defineComponent, inject, onBeforeUnmount, onMounted, provide, ref, toRefs, type ClassValue, type InjectionKey, type ToRefs } from 'vue'
import type { AttrProps } from './utils/common'
import { FORM_ITEM_ERROR } from './utils/form'

type Position = 'top' | 'left'
type Size = 'small' | 'default'
type Validator = { validate: () => boolean }

export type FormInstance = Validator

type FormContext = ToRefs<FormProps> & { fields: Set<Validator> }

type FormProps = AttrProps & {
    model?: Record<string, unknown>
    labelClass?: ClassValue
    labelPosition?: Position
    size?: Size
}

const FORM_CONTEXT_KEY: InjectionKey<FormContext> = Symbol('FORM')

export const Form = defineComponent<FormProps>((props, { slots, attrs, expose }) => {
    const fields = new Set<Validator>()
    const validate = () => !!props.model && [...fields].map(field => field.validate()).every(Boolean)
    expose({ validate } satisfies FormInstance)

    provide(FORM_CONTEXT_KEY, { ...toRefs(props), fields })

    return () => <form class={['ui-form', attrs.class]}>{slots.default?.()}</form>
}, {
    inheritAttrs: false,
    props: ['model', 'labelClass', 'labelPosition', 'size'],
})

type FormItemProps = AttrProps & {
    label?: string
    prop?: string
    required?: boolean
    message?: string
}

export const FormItem = defineComponent<FormItemProps>((props, { slots, attrs }) => {
    const form = inject(FORM_CONTEXT_KEY, undefined)
    const error = ref('')
    provide(FORM_ITEM_ERROR, error)
    const labelPos = computed(() => form?.labelPosition?.value ?? 'left')
    const size = computed(() => form?.size?.value ?? 'default')

    const validate = (): boolean => {
        if (!props.prop || !props.required) return true
        const value = form?.model?.value?.[props.prop]
        const failed = value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length)
        error.value = failed ? props.message ?? `${props.prop} is required` : ''
        return !failed
    }
    const field: Validator = { validate }
    onMounted(() => form?.fields.add(field))
    onBeforeUnmount(() => form?.fields.delete(field))

    const onFocusout = ({ currentTarget, relatedTarget }: FocusEvent) => {
        if (relatedTarget instanceof Node && currentTarget instanceof Node && currentTarget.contains(relatedTarget)) return
        validate()
    }

    return () => <div class={[
        'mb-4.5',
        labelPos.value === 'top' && 'block',
        labelPos.value === 'left' && 'flex',
        attrs.class,
    ]}>
        <div class={[
            labelPos.value === 'top' && 'block w-fit mb-2',
            labelPos.value === 'left' && 'inline-flex items-start pe-3 justify-start',
            size.value === 'small' && 'h-6 leading-6 text-xs',
            size.value === 'default' && 'h-8 leading-8 text-sm',
            form?.labelClass?.value,
        ]}>
            {props.required && <span class='text-danger mr-1'>*</span>}
            {slots.label?.() ?? props.label}
        </div>
        <div
            class={[
                'relative flex flex-1 flex-wrap items-center min-w-0',
                size.value === 'small' && 'text-xs leading-6',
                size.value === 'default' && 'text-sm leading-8',
            ]}
            onFocusout={onFocusout}
        >
            {slots.default?.()}
            {!!error.value && (
                <div class='absolute top-full left-0 pt-0.5 text-danger text-xs leading-none' role='alert'>
                    {error.value}
                </div>
            )}
        </div>
    </div>
}, {
    inheritAttrs: false,
    props: ['label', 'prop', 'required', 'message'],
})