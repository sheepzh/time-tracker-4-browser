import { Check, Minus } from '@element-plus/icons-vue'
import type { FunctionalComponent } from 'vue'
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

export const Checkbox: FunctionalComponent<CheckboxProps> = (
    { modelValue, disabled, indeterminate, label, border, size = 'default', onClick, onChange },
    { attrs },
) => (
    <label
        {...attrs}
        class={[
            'ui-checkbox relative inline-flex flex-none items-center align-middle select-none',
            disabled ? 'cursor-not-allowed' : 'cursor-pointer',
            border && [
                'box-border h-8 ps-2.25 pe-3.75 rounded border border-solid',
                disabled ? 'border-line-light bg-fill-light'
                    : [modelValue ? 'border-primary' : 'border-line hover:border-primary', 'bg-surface'],
            ],
        ]}
        onClick={onClick}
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
                disabled={disabled}
                checked={modelValue}
                onChange={({ target }) => target instanceof HTMLInputElement && onChange?.(target.checked)}
                ref={el => el instanceof HTMLInputElement && (el.indeterminate = !!indeterminate)}
            />
            {(indeterminate || modelValue) && (
                <Icon class="pointer-events-none absolute text-white text-xs">
                    {indeterminate ? <Minus /> : <Check />}
                </Icon>
            )}
        </span>
        {label && (
            <span class={[
                'ms-2',
                size === 'small' && 'text-xs',
                size === 'default' && 'text-sm',
                disabled ? 'text-fg-disabled' : 'text-fg',
            ]}>
                {label}
            </span>
        )}
    </label>
)
Checkbox.props = ['modelValue', 'disabled', 'indeterminate', 'label', 'border', 'size', 'onClick', 'onChange']
