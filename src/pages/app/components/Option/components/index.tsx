import { InfoFilled } from '@element-plus/icons-vue'
import { Icon } from '@pages/ui'
import type { FunctionalComponent } from 'vue'

const Tag: FunctionalComponent<{}> = (_, { slots }) => (
    <span style={{ color: '#F56C6C' }}>
        {slots.default?.()}
    </span>
)
Tag.displayName = 'OptionTag'
export const OptionTag = Tag

const Tooltip: FunctionalComponent<{}> = (_, { slots: { default: content } }) => (
    content ? (
        <Tooltip v-slots={{ content }}>
            <Icon class='text-base'><InfoFilled /></Icon>
        </Tooltip >
    ) : null
)
Tooltip.displayName = 'OptionTooltip'
export const OptionTooltip = Tooltip

export { default as OptionItem } from "./Item"
export { default as OptionLines } from "./Lines"

