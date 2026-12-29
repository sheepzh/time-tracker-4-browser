import { Loading } from '@element-plus/icons-vue'
import { h, isVNode, type ButtonHTMLAttributes, type ClassValue, type Component, type FunctionalComponent, type VNode } from 'vue'
import { Icon } from './Icon'
import type { AttrProps, Size, Variant } from './utils/common'

type ButtonEffect = 'solid' | 'link' | 'text'
type ButtonShape = 'round' | 'circle'
type ButtonType = 'default' | Variant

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
    labelClass?: ClassValue
}

type SubProps = MakeRequired<Omit<ButtonProps, 'effect'>, 'size' | 'type' | 'shape'> & {
    inactive?: boolean
}

const ButtonBase: FunctionalComponent<ButtonProps> = (
    { type = 'default', size = 'default', effect = 'solid', shape = 'round', loading, disabled, icon, labelClass, nativeType = 'button', onClick },
    { slots, attrs }
) => (
    <button
        {...attrs}
        type={nativeType}
        disabled={disabled || loading}
        aria-disabled={disabled || loading}
        onClick={onClick}
        class={[
            'ui-button inline-flex items-center justify-center box-border align-middle whitespace-nowrap capitalize',
            'cursor-pointer select-none appearance-none font-[inherit] font-medium leading-none text-center',
            'border border-solid outline-none transition-all duration-100 focus-visible:outline-2',
            'focus-visible:outline-solid focus-visible:outline-offset-1',
            (type === 'default' || type === 'primary') && 'focus-visible:outline-primary-border-strong',
            type === 'success' && 'focus-visible:outline-success-border-strong',
            type === 'info' && 'focus-visible:outline-info-border-strong',
            type === 'warning' && 'focus-visible:outline-warning-border-strong',
            type === 'danger' && 'focus-visible:outline-danger-border-strong',
            effect === 'link' ? 'h-auto p-0.5' : [
                shape === 'circle' && [
                    'rounded-full',
                    size === 'default' && 'size-8 p-2',
                    size === 'small' && 'size-6 p-1.25',
                    size === 'large' && 'size-10 p-3'
                ],
                shape === 'round' && [
                    'rounded',
                    size === 'default' && 'h-8 px-3.75 py-2',
                    size === 'small' && 'h-6 px-2.75 py-1.25 rounded-[3px]',
                    size === 'large' && 'h-10 px-4.75 py-3',
                ]
            ],
            size === 'small' && 'text-xs',
            (size === 'default' || size === 'large') && 'text-sm',
            (disabled || loading) && 'cursor-not-allowed',
            loading && [
                'relative pointer-events-none',
                "before:content-[''] before:absolute before:-inset-px before:z-1 before:rounded-[inherit]",
                'before:bg-surface/50 before:pointer-events-none',
            ]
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
            ],
            labelClass,
        ]}>
            {slots.default()}
        </span>}
    </button>
)
ButtonBase.props = ['type', 'size', 'effect', 'shape', 'loading', 'disabled', 'icon', 'nativeType', 'labelClass', 'onClick']

const Solid: FunctionalComponent<SubProps> = ({ type, inactive, ...attrs }, { slots }) => (
    <ButtonBase
        {...attrs}
        type={type}
        effect='solid'
        class={[
            type !== 'default' && 'text-white',
            type !== 'default' && inactive && 'hover:text-white',
            inactive ? [
                type === 'default' && 'text-fg-placeholder bg-surface border-line-light',
                type === 'primary' && 'bg-primary-border-strong border-primary-border-strong',
                type === 'success' && 'bg-success-border-strong border-success-border-strong',
                type === 'info' && 'bg-info-border-strong border-info-border-strong',
                type === 'warning' && 'bg-warning-border-strong border-warning-border-strong',
                type === 'danger' && 'bg-danger-border-strong border-danger-border-strong',
            ] : [
                type === 'default' && 'text-fg bg-surface border-line hover:text-primary hover:bg-primary-bg hover:border-primary-border active:text-primary active:bg-primary-bg active:border-primary',
                type === 'primary' && 'bg-primary border-primary hover:bg-primary-hover hover:border-primary-hover active:bg-primary-active active:border-primary-active',
                type === 'success' && 'bg-success border-success hover:bg-success-hover hover:border-success-hover active:bg-success-active active:border-success-active',
                type === 'info' && 'bg-info border-info hover:bg-info-hover hover:border-info-hover active:bg-info-active active:border-info-active',
                type === 'warning' && 'bg-warning border-warning hover:bg-warning-hover hover:border-warning-hover active:bg-warning-active active:border-warning-active',
                type === 'danger' && 'bg-danger border-danger hover:bg-danger-hover hover:border-danger-hover active:bg-danger-active active:border-danger-active',
            ]
        ]}
        v-slots={slots}
    />
)

const Link: FunctionalComponent<SubProps> = ({ type, inactive, ...attrs }, { slots }) => (
    <ButtonBase
        {...attrs}
        type={type}
        effect='link'
        class={[
            'bg-transparent border-transparent',
            inactive ? [
                type === 'default' && 'text-fg-placeholder',
                type === 'primary' && 'text-primary-border-strong',
                type === 'success' && 'text-success-border-strong',
                type === 'info' && 'text-info-border-strong',
                type === 'warning' && 'text-warning-border-strong',
                type === 'danger' && 'text-danger-border-strong',
            ] : [
                type !== 'default' && 'hover:bg-transparent hover:border-transparent active:bg-transparent active:border-transparent',
                type === 'default' && 'text-fg hover:text-fg-weak hover:bg-transparent hover:border-transparent active:text-fg-strong active:bg-transparent active:border-transparent',
                type === 'primary' && 'text-primary hover:text-primary-border-strong active:text-primary-active',
                type === 'success' && 'text-success hover:text-success-border-strong active:text-success-active',
                type === 'info' && 'text-info hover:text-info-border-strong active:text-info-active',
                type === 'warning' && 'text-warning hover:text-warning-border-strong active:text-warning-active',
                type === 'danger' && 'text-danger hover:text-danger-border-strong active:text-danger-active',
            ]
        ]}
        v-slots={slots}
    />
)

const Text: FunctionalComponent<SubProps> = ({ type, inactive, ...attrs }, { slots }) => (
    <ButtonBase
        {...attrs}
        type={type}
        effect='text'
        class={[
            'bg-transparent border-transparent',
            inactive ? [
                type === 'default' && 'text-fg-placeholder',
                type === 'primary' && 'text-primary-border-strong',
                type === 'success' && 'text-success-border-strong',
                type === 'info' && 'text-info-border-strong',
                type === 'warning' && 'text-warning-border-strong',
                type === 'danger' && 'text-danger-border-strong',
            ] : [
                'hover:bg-fill-light active:bg-fill',
                type === 'default' && 'text-fg',
                type === 'primary' && 'text-primary',
                type === 'success' && 'text-success',
                type === 'info' && 'text-info',
                type === 'warning' && 'text-warning',
                type === 'danger' && 'text-danger',
            ]
        ]}
        v-slots={slots}
    />
)

Link.props = Text.props = Solid.props = [
    'type', 'size', 'shape', 'loading', 'disabled', 'icon', 'nativeType', 'onClick', 'inactive',
]

const BUTTON_EFFECT: Record<ButtonEffect, FunctionalComponent<SubProps>> = {
    solid: Solid,
    link: Link,
    text: Text,
}

export const Button: FunctionalComponent<ButtonProps> = ({
    effect = 'solid', type = 'default', size = 'default', shape = 'round', ...attrs
}, { slots }) => {
    const inactive = attrs.loading || attrs.disabled
    const Comp = BUTTON_EFFECT[effect]
    return <Comp {...attrs} type={type} size={size} shape={shape} inactive={inactive} v-slots={slots} />
}
Button.props = ['type', 'size', 'effect', 'shape', 'loading', 'disabled', 'icon', 'nativeType', 'labelClass', 'onClick']