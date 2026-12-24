import { Check, Minus } from '@element-plus/icons-vue'
import { defineComponent } from 'vue'
import { Icon } from './Icon'
import type { AttrProps } from './utils/common'

export type CheckboxProps = AttrProps & Partial<ModelValue<boolean>> & {
    disabled?: boolean
    indeterminate?: boolean
    label?: string
    border?: boolean
    size?: 'small' | 'default'
    onClick?: ArgCallback<MouseEvent>
}

export const Checkbox = defineComponent<CheckboxProps>((props, { attrs }) => () => (
    <label
        {...attrs}
        class={[
            'ui-checkbox relative inline-flex flex-none items-center align-middle select-none',
            props.disabled ? 'cursor-not-allowed' : 'cursor-pointer',
            props.border && [
                'box-border h-8 ps-2.25 pe-3.75 rounded border border-solid',
                props.disabled ? 'border-line-light bg-fill-light'
                    : [props.modelValue ? 'border-primary' : 'border-line hover:border-primary', 'bg-surface'],
            ],
        ]}
        onClick={props.onClick}
    >
        <span class="relative inline-flex flex-none items-center justify-center align-middle size-3.5">
            <input
                type="checkbox"
                class={[
                    'appearance-none absolute inset-0 box-border size-full m-0 p-0 rounded-xs border border-solid border-line bg-surface cursor-pointer',
                    'checked:border-primary checked:bg-primary',
                    'indeterminate:border-primary indeterminate:bg-primary',
                    'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-primary',
                    'disabled:bg-fill-light disabled:border-line-light disabled:cursor-not-allowed',
                ]}
                disabled={props.disabled}
                checked={props.modelValue}
                onChange={({ target }) => target instanceof HTMLInputElement && props.onChange?.(target.checked)}
                ref={el => el instanceof HTMLInputElement && (el.indeterminate = !!props.indeterminate)}
            />
            {(props.indeterminate || props.modelValue) && (
                <Icon class="pointer-events-none absolute text-white text-xs">
                    {props.indeterminate ? <Minus /> : <Check />}
                </Icon>
            )}
        </span>
        {props.label && (
            <span class={[
                'ms-2',
                props.size === 'small' ? 'text-xs' : 'text-sm',
                props.disabled ? 'text-fg-disabled' : 'text-fg',
            ]}>
                {props.label}
            </span>
        )}
    </label>
), {
    inheritAttrs: false,
    props: ['modelValue', 'disabled', 'indeterminate', 'label', 'border', 'size', 'onClick', 'onChange'],
})

