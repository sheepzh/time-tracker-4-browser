import { Close } from '@element-plus/icons-vue'
import { stopPropagationAfter } from '@util/document'
import type { FunctionalComponent } from 'vue'
import { Icon } from './Icon'
import type { AttrProps, Size, Variant } from './utils/common'

type TagEffect = 'light' | 'plain'

type Props = AttrProps & {
    type?: Variant
    size?: Size
    effect?: TagEffect
    closable?: boolean
    onClose?: NoArgCallback
}

export const Tag: FunctionalComponent<Props> = (
    { type = 'primary', size = 'default', effect = 'light', closable, onClose },
    { slots, attrs }
) => (
    <span
        {...attrs}
        class={[
            'ui-tag inline-flex items-center justify-center align-middle box-border relative',
            'text-xs leading-normal whitespace-nowrap rounded border border-solid',
            size === 'small' && 'h-5 px-1.75',
            size === 'default' && 'h-6 px-2.25',
            size === 'large' && 'h-8 px-2.75',
            type === 'primary' && 'text-primary',
            type === 'success' && 'text-success',
            type === 'info' && 'text-info',
            type === 'warning' && 'text-warning',
            type === 'danger' && 'text-danger',
            effect === 'light' && [
                type === 'primary' && 'bg-primary-bg border-primary-border',
                type === 'success' && 'bg-success-bg border-success-border',
                type === 'info' && 'bg-info-bg border-info-border',
                type === 'warning' && 'bg-warning-bg border-warning-border',
                type === 'danger' && 'bg-danger-bg border-danger-border',
            ],
            effect === 'plain' && [
                'bg-surface',
                type === 'primary' && 'border-primary-border-strong',
                type === 'success' && 'border-success-border-strong',
                type === 'info' && 'border-info-border-strong',
                type === 'warning' && 'border-warning-border-strong',
                type === 'danger' && 'border-danger-border-strong',
            ],
            closable && [
                size === 'small' && 'pe-0.75',
                size === 'default' && 'pe-1.25',
                size === 'large' && 'pe-1.75',
            ],
        ]}
    >
        <span class='flex items-center gap-0.5 min-w-0'>{slots.default?.()}</span>
        <button
            v-show={closable}
            class={[
                'shrink-0 inline-flex items-center justify-center cursor-pointer overflow-hidden rounded-full border-none bg-transparent p-0 outline-none text-inherit hover:text-white',
                size === 'small' && 'ms-1',
                size === 'default' && 'ms-1.5',
                size === 'large' && 'ms-2',
                type === 'primary' && 'hover:bg-primary',
                type === 'success' && 'hover:bg-success',
                type === 'info' && 'hover:bg-info',
                type === 'warning' && 'hover:bg-warning',
                type === 'danger' && 'hover:bg-danger',
            ]}
            onClick={ev => stopPropagationAfter(ev, () => onClose?.())}
        >
            <Icon class={[
                size === 'small' && 'text-xs scale-80',
                size === 'default' && 'text-xs',
                size === 'large' && 'text-sm',
            ]}><Close /></Icon>
        </button>
    </span>
)
Tag.props = ['type', 'size', 'effect', 'round', 'closable', 'onClose']
