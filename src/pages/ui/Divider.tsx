import type { FunctionalComponent } from 'vue'
import type { AttrProps } from './utils/common'

type Props = AttrProps & {
    direction?: 'horiz' | 'vert'
    label?: string
}

export const Divider: FunctionalComponent<Props> = ({ direction = 'horiz', label }, { attrs }) => (
    <div
        {...attrs}
        class={[
            'ui-divider',
            direction === 'vert' && 'inline-block align-middle h-full w-px mx-2 bg-line',
            direction === 'horiz' && [
                'w-full my-2 flex items-center text-sm font-medium text-fg-strong',
                'before:flex-1 before:h-px before:bg-line after:flex-1 after:h-px after:bg-line',
            ]
        ]}
    >
        <span
            v-show={direction === 'horiz' && label}
            class='px-5 text-sm whitespace-nowrap font-normal'
        >
            {label}
        </span>
    </div >
)
Divider.props = ['direction', 'label']