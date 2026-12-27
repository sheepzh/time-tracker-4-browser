import { Link } from '@pages/ui'
import type { Component, FunctionalComponent } from "vue"

const _default: FunctionalComponent<{ href?: string, icon?: Component }> = ({ href, icon }, { slots }) => (
    <Link href={href} target="_blank" icon={icon} iconClass='max-sm:hidden'>
        {slots.default?.() ?? href ?? ''}
    </Link>
)
_default.props = ['href', 'icon']

export default _default