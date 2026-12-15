import HostAlert from "@app/components/common/HostAlert"
import { Flex } from '@pages/components'
import { SiteMap } from "@util/site"
import { ElScrollbar } from "element-plus"
import { StyleValue, type FunctionalComponent } from "vue"

type Props = {
    modelValue?: tt4b.stat.SiteRow[]
    clickDisabled?: boolean
}

const TooltipSiteList: FunctionalComponent<Props> = ({ clickDisabled, modelValue }) => {
    const iconMap = new SiteMap<string | undefined>()
    const clickable = !clickDisabled
    modelValue?.forEach(({ siteKey, iconUrl }) => iconMap.put(siteKey, iconUrl))
    return (
        <ElScrollbar
            maxHeight="400px"
            height="fit-content"
            viewStyle={{ padding: '10px 0', marginInlineEnd: '11px' } satisfies StyleValue}
        >
            <Flex gap={8} column>
                {iconMap.map((key, icon) => <HostAlert value={key} iconUrl={icon} clickable={clickable} />)}
            </Flex>
        </ElScrollbar>
    )
}

export default TooltipSiteList