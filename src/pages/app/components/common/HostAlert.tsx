/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { Monitor } from '@element-plus/icons-vue'
import { Icon, Img, Link } from '@pages/ui'
import { IS_SAFARI } from "@util/constant/environment"
import { isRemainHost } from '@util/constant/remain-host'
import type { FunctionalComponent } from 'vue'

type Props = {
    value: tt4b.site.SiteKey
    iconUrl?: string
    hideIcon?: boolean
    clickable?: boolean
}

const HostAlert: FunctionalComponent<Props> = ({ clickable = true, value: { host, type }, hideIcon, iconUrl }) => {
    const canClick = clickable && type === 'normal' && host && !isRemainHost(host)
    return (
        <div class='inline-flex break-all min-w-0 gap-1 align-baseline'>
            <div
                v-show={!hideIcon && !IS_SAFARI}
                class='inline-flex justify-center flex-wrap align-baseline shrink-0 size-3 relative top-0.75'
            >
                <Img src={iconUrl} class='size-full object-contain inline'>
                    <Icon><Monitor /></Icon>
                </Img>
            </div>
            <Link
                href={canClick ? `http://${host}` : undefined}
                target={canClick ? '_blank' : undefined}
                underline={canClick ? 'hover' : 'never'}
                class={canClick ? 'cursor-pointer' : 'cursor-default!'}
            >
                {host}
            </Link>
        </div>
    )
}

export default HostAlert