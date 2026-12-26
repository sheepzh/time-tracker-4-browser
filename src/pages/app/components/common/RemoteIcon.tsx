import { UploadFilled } from '@element-plus/icons-vue'
import { Icon } from '@pages/ui'
import type { FunctionalComponent } from 'vue'

export const RemoteIcon: FunctionalComponent<{ visible?: boolean }> =
    ({ visible }) => !!visible && <Icon><UploadFilled /></Icon>
