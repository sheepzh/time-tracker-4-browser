import HostAlert from "@app/components/common/HostAlert"
import { Scrollbar } from '@pages/ui'
import { SiteMap } from "@util/site"
import type { FunctionalComponent } from "vue"

type Props = {
    value?: tt4b.stat.SiteRow[]
    disabled?: boolean
}

const TooltipSiteList: FunctionalComponent<Props> = ({ disabled, value }) => {
    const iconMap = new SiteMap<string | undefined>()
    value?.forEach(({ siteKey, iconUrl }) => iconMap.put(siteKey, iconUrl))
    return (
        <Scrollbar class='h-fit max-h-100'>
            <div class='flex flex-col gap-2 py-2.5 me-2.75'>
                {iconMap.map((k, icon) => <HostAlert value={k} iconUrl={icon} clickable={!disabled} />)}
            </div>
        </Scrollbar>
    )
}

export default TooltipSiteList