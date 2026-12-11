import { createTabAfterCurrent } from "@api/chrome/tab"
import { t } from '@app/locale'
import { Pointer } from "@element-plus/icons-vue"
import { Box } from '@pages/components'
import { CROWDIN_HOMEPAGE } from "@util/constant/url"
import { ElButton, ElCard } from "element-plus"
import type { FunctionalComponent } from "vue"
import AlertLines from '../common/AlertLines'
import ContentContainer from '../common/ContentContainer'
import MemberList from "./MemberList"
import ProgressList from "./ProgressList"

const handleJump = () => createTabAfterCurrent(CROWDIN_HOMEPAGE)

const HelpUs: FunctionalComponent = () => (
    <ContentContainer>
        <ElCard>
            <AlertLines
                title={msg => msg.helpUs.title}
                lines={[
                    msg => msg.helpUs.alert.l1,
                    msg => msg.helpUs.alert.l2,
                    msg => msg.helpUs.alert.l3,
                ]}
            />
            <Box marginBlock={30}>
                <ElButton type="primary" size="large" icon={Pointer} onClick={handleJump}>
                    {t(msg => msg.helpUs.button)}
                </ElButton>
            </Box>
            <ProgressList />
            <MemberList />
        </ElCard>
    </ContentContainer>
)
HelpUs.displayName = 'HelpUs'

export default HelpUs