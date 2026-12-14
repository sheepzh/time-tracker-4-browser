import { h, type FunctionalComponent } from "vue"
import { ALL_BASE_PROPS, wrapStyle, type BaseProps } from "./common"

type Props = BaseProps & {
    as?: keyof HTMLElementTagNameMap
}

const Box: FunctionalComponent<Props> = ({ as, id, class: cls, onClick, ...props }, { slots, attrs }) => {
    const style = wrapStyle(props, {})
    style.display = props.inline ? 'inline-block' : 'block'
    return h(as ?? 'div', { ...attrs, id, class: cls, onClick, style }, slots)
}
Box.displayName = 'Box'
Box.props = [...ALL_BASE_PROPS, 'as']

export default Box
