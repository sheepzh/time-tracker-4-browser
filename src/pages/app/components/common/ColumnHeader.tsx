import { InfoFilled } from "@element-plus/icons-vue"
import { Flex } from '@pages/components'
import { Icon, Tooltip } from '@pages/ui'
import { FunctionalComponent } from 'vue'

type Props = {
    label: string
    tooltip?: string
}

const ColumnHeader: FunctionalComponent<Props> = ({ label, tooltip }, { slots }) => (
    <Flex justify="center" align="center" gap={4}>
        <span>{label}</span>
        <Tooltip
            content={tooltip}
            placement="top"
            v-slots={{
                content: slots.tooltip,
                default: () => (
                    <Flex height='100%'>
                        <Icon>
                            <InfoFilled />
                        </Icon>
                    </Flex>
                ),
            }}
        />
    </Flex>
)
ColumnHeader.displayName = 'ColumnHeader'

export default ColumnHeader