import type { FunctionalComponent } from 'vue'
import './scrollbar.css'
import type { AttrProps } from './utils/common'

type Direction = 'vert' | 'horiz' | 'both'
type Gutter = 'auto' | 'stable'

type ScrollbarProps = AttrProps & {
    direction?: Direction
    gutter?: Gutter
    onScroll?: ArgCallback<Event>
}

export const Scrollbar: FunctionalComponent<ScrollbarProps> = (
    { direction = 'both', gutter = 'stable', onScroll },
    { slots, attrs: { class: cls, ...attrs } },
) => (
    <div {...attrs} onScroll={onScroll} class={[
        'ui-scroll',
        gutter === 'stable' && 'scrollbar-gutter-stable',
        gutter === 'auto' && 'scrollbar-gutter-auto',
        direction === 'vert' && 'overflow-y-auto overflow-x-hidden',
        direction === 'horiz' && 'overflow-y-hidden overflow-x-auto',
        direction === 'both' && 'overflow-auto',
        cls,
    ]}>
        {slots.default?.()}
    </div>
)
Scrollbar.props = ['direction', 'gutter', 'onScroll']