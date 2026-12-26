import type { FunctionalComponent } from 'vue'
import type { AttrProps } from './utils/common'

type IconProps = AttrProps

export const Icon: FunctionalComponent<IconProps> = (_, { slots, attrs }) => (
    <i {...attrs} class='ui-icon inline-flex items-center justify-center relative size-[1em] leading-[1em] fill-current [&>svg]:size-[1em]'>
        {slots.default?.()}
    </i>
)
Icon.displayName = 'Icon'