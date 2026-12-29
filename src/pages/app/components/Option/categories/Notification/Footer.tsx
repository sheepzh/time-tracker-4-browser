import { sendMsg2Runtime } from '@api/sw/common'
import { t } from '@app/locale'
import { Operation } from '@element-plus/icons-vue'
import { Flex } from '@pages/components'
import { Button, Divider, Message } from '@pages/ui'
import type { FunctionalComponent } from 'vue'

const Footer: FunctionalComponent<{}> = () => {
    const handleTest = async () => {
        try {
            const errMsg = await sendMsg2Runtime('option.testNotification')
            if (errMsg) throw new Error(errMsg)
            Message.success('Valid!')
        } catch (e) {
            const msg = e instanceof Error ? e.message : e?.toString() ?? 'Unknown error'
            Message.error(msg)
        }
    }

    return <>
        <Divider />
        <Flex gap={12} wrap>
            <Button type="primary" icon={Operation} onClick={handleTest}>
                {t(msg => msg.button.test)}
            </Button>
        </Flex>
    </>
}

export default Footer