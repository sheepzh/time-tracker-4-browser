import { stopPropagationAfter } from '@util/document'
import { h, type ClassValue, type Component, type FunctionalComponent } from 'vue'
import { Icon } from './Icon'
import type { AttrProps, Variant } from './utils/common'

type Type = 'default' | Variant
type Underline = 'always' | 'never' | 'hover'

type Props = AttrProps & PartialPick<HTMLAnchorElement, 'href' | 'target'> & {
    type?: Type
    underline?: Underline | true
    icon?: Component
    onClick?: NoArgCallback
    iconClass?: ClassValue
}

export const Link: FunctionalComponent<Props> = (
    { href, target, type = 'default', underline = 'hover', icon, iconClass, onClick },
    { slots, attrs }
) => (
    <a
        {...attrs}
        href={href}
        target={target}
        onClick={ev => stopPropagationAfter(ev, onClick)}
        class={[
            'ui-link inline-flex items-center justify-center align-middle box-border gap-1 text-sm font-medium cursor-pointer',
            type === 'default' && 'text-fg hover:text-primary',
            type === 'primary' && 'text-primary hover:text-primary-hover',
            type === 'success' && 'text-success hover:text-success-hover',
            type === 'info' && 'text-info hover:text-info-hover',
            type === 'warning' && 'text-warning hover:text-warning-hover',
            type === 'danger' && 'text-danger hover:text-danger-hover',
            (underline === 'always' || underline === true) && 'underline',
            underline === 'hover' && 'no-underline hover:underline',
            underline === 'never' && 'no-underline',
        ]}
    >
        {icon && <Icon class={['flex-none', iconClass]}>{h(icon)}</Icon>}
        {slots.default && <span class='inline-flex items-center'>{slots.default()}</span>}
    </a>
)
Link.props = ['href', 'target', 'type', 'underline', 'icon', 'onClick', 'iconClass']