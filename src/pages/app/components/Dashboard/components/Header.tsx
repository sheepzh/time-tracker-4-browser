import { sendMsg2Runtime } from '@api/sw/common'
import { t } from '@app/locale'
import { Share } from '@element-plus/icons-vue'
import { useDayOffset, useRequest } from '@hooks'
import { dateFmt } from '@i18n'
import { Box, Flex } from '@pages/components'
import { StatDay } from '@util/day'
import { ElButton, ElText } from 'element-plus'
import { computed, defineComponent } from 'vue'

const Header = defineComponent<{ onShare?: NoArgCallback }>(props => {
    const { today, dayStart } = useDayOffset()
    const { data: installedTs } = useRequest(() => sendMsg2Runtime('meta.installTs'))
    const range = computed(() => {
        const ts = installedTs.value
        if (!ts) return today.value.rangeTo(0)
        return StatDay.of(new Date(ts), dayStart.value).rangeTo(today.value)
    })

    const fmt = dateFmt({ month: 'short', year: 'numeric', day: 'numeric' })
    return () => (
        <Flex justify='space-between'>
            <Flex gap={10} align='center' paddingInline={5}>
                <Box fontSize='extra-large' fontWeight='bold' color='text-primary'>
                    {t(msg => msg.menu.dashboard)}
                </Box>
                <ElText type='info'>
                    {range.value.format(fmt)}
                </ElText>
            </Flex>
            <Flex>
                <ElButton onClick={props.onShare} circle>
                    <Share />
                </ElButton>
            </Flex>
        </Flex>
    )
})

export default Header