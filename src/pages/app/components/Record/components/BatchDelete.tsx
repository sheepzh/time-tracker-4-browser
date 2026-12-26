import { getGroup } from "@api/chrome/tabGroups"
import {
    batchDeleteStats, countGroupStatsByIds, countSiteStats, deleteSiteStatByGroup, deleteSiteStatByHost,
} from "@api/sw/stat"
import { t } from '@app/locale'
import { DeleteFilled } from "@element-plus/icons-vue"
import { Button } from '@pages/ui'
import { cvt2LocaleDate } from '@pages/util/time'
import { isGroup, isNormalSite, isSite } from "@util/stat"
import { ElMessage, ElMessageBox } from "element-plus"
import { defineComponent } from "vue"
import { detectScope } from '../common'
import { useRecord } from "../context"
import type { RecordFilterOption } from "../types"

async function extractExample(hostExample: string | undefined, groupIdExample: number | undefined): Promise<string> {
    if (hostExample) return hostExample
    if (groupIdExample) {
        const group = await getGroup(groupIdExample)
        return group?.title ?? `ID:${groupIdExample}`
    }
    // Never happen
    return 'NaN'
}

async function computeBatchDeleteMsg(selected: tt4b.stat.Row[], filter: RecordFilterOption): Promise<string> {
    const host: string[] = []
    const groupIds: number[] = []
    selected.forEach(row => {
        isSite(row) && host.push(row.siteKey.host)
        isGroup(row) && groupIds.push(row.groupKey)
    })
    const example = await extractExample(host[0], groupIds[0])
    const scope = detectScope(filter)
    if (scope === 'row') {
        return t(msg => msg.record.batchDelete.confirmMsgAll, { count: selected.length, example })
    }

    const date = scope === 'all' ? undefined : scope.toRangeStr()
    const siteCount = host.length ? await countSiteStats({ host, date }) : 0
    const groupCount = groupIds.length ? await countGroupStatsByIds({ groupIds, date }) : 0
    const count = siteCount + groupCount

    return scope === 'all'
        ? t(msg => msg.record.batchDelete.confirmMsgAll, { count, example })
        : t(msg => msg.record.batchDelete.confirmMsg, { count, example, date: cvt2LocaleDate(scope) })
}

async function deleteBatch(selected: tt4b.stat.Row[], filter: RecordFilterOption) {
    const scope = detectScope(filter)
    if (scope === "row") {
        await batchDeleteStats(selected)
        return
    }
    const date = scope === 'all' ? undefined : scope.toRangeStr()
    for (const row of selected) {
        isNormalSite(row) && await deleteSiteStatByHost(row.siteKey.host, date)
        isGroup(row) && await deleteSiteStatByGroup(row.groupKey, date)
    }
}

type Props = {
    list: tt4b.stat.Row[]
    onDelete?: NoArgCallback
}

const BatchDelete = defineComponent<Props>(props => {
    const { filter } = useRecord()
    const onClick = async () => {
        if (!props.list.length) return ElMessage.info("No item selected")
        ElMessageBox({
            message: await computeBatchDeleteMsg(props.list, filter),
            type: "warning",
            confirmButtonText: t(msg => msg.button.okay),
            showCancelButton: true,
            cancelButtonText: t(msg => msg.button.dont),
            closeOnPressEscape: false,
            closeOnClickModal: false
        }).then(async () => {
            await deleteBatch(props.list, filter)
            ElMessage.success(t(msg => msg.operation.successMsg))
            props.onDelete?.()
        }).catch(() => { })
    }

    return () => (
        <Button type="danger" effect='link' size='small' icon={DeleteFilled} onClick={onClick}>
            {t(msg => msg.button.delete)}
        </Button>
    )
}, { props: ['list', 'onDelete'] })

export default BatchDelete