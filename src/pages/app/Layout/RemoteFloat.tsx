import { t } from '@app/locale'
import { UploadFilled } from '@element-plus/icons-vue'
import { useRemote } from '@hooks'
import { Button, Icon, Tooltip } from '@pages/ui'
import { defineComponent } from 'vue'

const RemoteFloat = defineComponent<{}>(() => {
    const { available, remote } = useRemote()
    const onToggle = () => available.value && (remote.value = !remote.value)

    return () => available.value && (
        <Tooltip
            placement='left'
            content={t(msg => msg.record.remoteReading[remote.value ? 'on' : 'off'])}
        >
            <div class='flex fixed right-2.5 bottom-2.5 z-999999'>
                <Button
                    size='small'
                    class='w-6 h-6'
                    type={remote.value ? 'primary' : undefined}
                    onClick={onToggle}
                >
                    <Icon class='text-base px-px'>
                        <UploadFilled />
                    </Icon>
                </Button>
            </div>
        </Tooltip>
    )
})

export default RemoteFloat