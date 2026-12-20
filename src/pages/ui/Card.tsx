import type { ClassValue, FunctionalComponent } from 'vue'
import type { AttrProps } from './utils/common'

type CardShadow = 'always' | 'hover' | 'never'

type CardProps = AttrProps & {
    shadow?: CardShadow
    bodyClass?: ClassValue
}

export const Card: FunctionalComponent<CardProps> = (
    { shadow, bodyClass },
    { slots, attrs },
) => (
    <div {...attrs} class={[
        'ui-card flex flex-col overflow-hidden rounded border border-solid border-line bg-surface text-fg-strong',
        'transition duration-300 [html[data-theme=dark]_&]:border-0',
        shadow === 'always' && 'shadow-card',
        shadow === 'hover' && 'hover:shadow-card focus:shadow-card',
    ]}>
        <div class={['ui-card-body grow overflow-auto p-5', bodyClass]}>
            {slots.default?.()}
        </div>
    </div>
)
Card.props = ['shadow', 'bodyClass']