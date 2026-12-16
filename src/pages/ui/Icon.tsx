import type { FunctionalComponent } from 'vue'
import type { AttrProps } from './common'
import './icon.css'

type IconProps = AttrProps

export const Icon: FunctionalComponent<IconProps> = (_, { slots, attrs: { class: cls, ...rest } }) => (
    <i
        class={[
            'ui-icon inline-flex items-center justify-center relative size-[1em] leading-[1em] fill-current',
            cls,
        ]}
        {...rest}
    >
        {slots.default?.()}
    </i>
)
Icon.displayName = 'Icon'