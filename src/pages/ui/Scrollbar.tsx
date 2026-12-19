import type { FunctionalComponent } from 'vue'
import type { AttrProps } from './common'
import './scrollbar.css'

type Direction = 'vert' | 'horiz' | 'both'

type ScrollbarProps = AttrProps & {
    direction?: Direction
    always?: boolean
    onScroll?: ArgCallback<Event>
}

export const Scrollbar: FunctionalComponent<ScrollbarProps> = (
    { direction = 'both', always, onScroll },
    { slots, attrs: { class: cls, ...attrs } },
) => (
    <div {...attrs} onScroll={onScroll} class={[
        'ui-scroll scrollbar-gutter-stable',
        direction === 'vert' && 'overflow-y-auto overflow-x-hidden',
        direction === 'horiz' && 'overflow-y-hidden overflow-x-auto',
        direction === 'both' && 'overflow-auto',
        always && 'ui-scroll-always',
        cls,
    ]}>
        {slots.default?.()}
    </div>
)
Scrollbar.props = ['direction', 'always', 'onScroll']