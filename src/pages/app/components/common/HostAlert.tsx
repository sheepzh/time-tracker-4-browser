/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { Monitor } from '@element-plus/icons-vue'
import { Flex, Img } from '@pages/components'
import { Icon } from '@pages/ui'
import { IS_SAFARI } from "@util/constant/environment"
import { isRemainHost } from '@util/constant/remain-host'
import { ElLink } from "element-plus"
import { type FunctionalComponent } from "vue"

type Props = {
    value: tt4b.site.SiteKey
    iconUrl?: string
    hideIcon?: boolean
    clickable?: boolean
}

const HostAlert: FunctionalComponent<Props> = ({ clickable = true, value: { host, type }, hideIcon, iconUrl }) => {
    const canClick = clickable && type === 'normal' && host && !isRemainHost(host)
    return (
        <Flex style={{ wordBreak: 'break-all' }} minWidth gap={4} inline align='baseline'>
            <Flex
                v-show={!hideIcon && !IS_SAFARI}
                justify='center' wrap inline align='baseline'
                shrink width='.8em' height='.8em'
                style={{ position: 'relative', top: '.15em' }}
            >
                <Img
                    src={iconUrl}
                    style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'inline' }}
                >
                    <Icon><Monitor /></Icon>
                </Img>
            </Flex>
            <ElLink
                href={canClick ? `http://${host}` : undefined}
                target={canClick ? '_blank' : undefined}
                underline={canClick ? "hover" : "never"}
                style={{ cursor: canClick ? 'pointer' : 'default' }}
            >
                {host}
            </ElLink>
        </Flex>
    )
}

export default HostAlert