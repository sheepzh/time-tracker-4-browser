import { tN } from '@app/locale'
import { Box, Flex } from '@pages/components'
import type { FunctionalComponent } from 'vue'

const TableSelection: FunctionalComponent<{ count: number }> = ({ count }, { slots }) => count ? (
    <Flex
        align='center' justify='space-between' padding={10}
        bgColor='var(--el-color-primary-light-9)'
        borderRadius='var(--el-border-radius-base)'
    >
        <Box as='span' inline>
            {tN(msg => msg.shared.nSelected, {
                n: <Box as='span' inline color='text-primary' fontWeight={600}>{count}</Box>
            })}
        </Box>
        {slots.default?.()}
    </Flex>
) : null

export default TableSelection