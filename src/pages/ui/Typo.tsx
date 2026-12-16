import { h, type FunctionalComponent } from 'vue'
import type { AttrProps } from './common'

type TypoProps = AttrProps & {
    as?: keyof HTMLElementTagNameMap
}

export const Typo: FunctionalComponent<TypoProps> = (
    { as },
    { slots, attrs: { class: cls, ...rest } },
) => h(as ?? 'span', {
    ...rest,
    class: ['ui-typo m-0 p-0 self-center wrap-break-word leading-[inherit] text-fg', cls],
}, slots.default?.())
Typo.props = ['as']