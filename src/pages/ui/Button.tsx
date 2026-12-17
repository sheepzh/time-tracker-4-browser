import { Loading } from '@element-plus/icons-vue'
import { h, isVNode, type ButtonHTMLAttributes, type Component, type FunctionalComponent, type VNode } from 'vue'
import type { AttrProps, Size, Variant } from './common'
import { Icon } from './Icon'

type ButtonEffect = 'solid' | 'link' | 'text'
type ButtonShape = 'round' | 'circle'
type ButtonType = Variant | 'default'

export type ButtonProps = AttrProps & {
    type?: ButtonType
    size?: Size
    effect?: ButtonEffect
    shape?: ButtonShape
    loading?: boolean
    disabled?: boolean
    icon?: Component | VNode
    nativeType?: ButtonHTMLAttributes['type']
    onClick?: ArgCallback<MouseEvent>
}

export const Button: FunctionalComponent<ButtonProps> = (
    { type = 'default', size = 'default', effect = 'solid', shape = 'round', loading, disabled, icon, nativeType = 'button', onClick },
    { slots, attrs }
) => (
    <button
        type={nativeType}
        disabled={disabled || loading}
        aria-disabled={disabled || loading}
        {...attrs}
        onClick={onClick}
        class={[
            'ui-button inline-flex items-center justify-center box-border align-middle whitespace-nowrap',
            'cursor-pointer select-none appearance-none font-[inherit] font-medium leading-none text-center',
            'border border-solid outline-none transition-all duration-100 focus-visible:outline-2',
            'focus-visible:outline-solid focus-visible:outline-offset-1',
            effect === 'link' ? 'h-auto p-0.5' : [
                shape === 'circle' && [
                    size === 'default' && 'size-8 p-2',
                    size === 'small' && 'size-6 p-1.25',
                    size === 'large' && 'size-10 p-3'
                ],
                shape === 'round' && [
                    size === 'default' && 'h-8 px-3.75 py-2',
                    size === 'small' && 'h-6 px-2.75 py-1.25',
                    size === 'large' && 'h-10 px-4.75 py-3',
                ]
            ],
            size === 'small' ? 'text-xs' : 'text-sm',
            // todo
        ]}
    >
        {loading
            ? <Icon class='ui-button-icon flex-none animate-rotating'><Loading /></Icon>
            : icon && <Icon class='ui-button-icon flex-none'>{isVNode(icon) ? icon : h(icon)}</Icon>
        }
        {slots.default && <span class={[
            'ui-button-text inline-flex items-center',
            (loading || icon) && [
                size === 'default' && 'ms-1.5',
                size === 'small' && 'ms-1',
                size === 'large' && 'ms-2',
            ]
        ]}>
            {slots.default()}
        </span>}
    </button>
)