import { h, type FunctionalComponent } from 'vue'
import type { AttrProps } from './utils/common'

type TypoProps = AttrProps & {
    as?: keyof HTMLElementTagNameMap
}

export const Typo: FunctionalComponent<TypoProps> = ({ as }, { slots, attrs }) => h(as ?? 'span', {
    ...attrs,
    class: ['ui-typo m-0 p-0 self-center wrap-break-word leading-[inherit] text-fg', attrs.class],
}, slots.default?.())
Typo.props = ['as']