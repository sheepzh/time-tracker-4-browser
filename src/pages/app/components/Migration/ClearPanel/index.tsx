/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { batchDeleteStats, listGroupStats, listSiteStats } from "@api/sw/stat"
import { t } from "@app/locale"
import { Message } from '@element-plus/icons-vue'
import { useDayOffset } from '@hooks'
import { BIRTHDAY, MILL_PER_SECOND, type Day } from '@util/day'
import { ElCard, ElMessageBox } from "element-plus"
import { defineComponent, type StyleValue } from "vue"
import { useDataMemory } from "../context"
import DataManageAlert from '../DataManageAlert'
import ClearFilter, { type FilterOption } from "./ClearFilter"

function buildClearStatQuery(option: FilterOption, today: Day): tt4b.stat.BaseQuery {
    const { date = BIRTHDAY.rangeTo(today.prev()), focus, visit } = option
    const focusMax = str2Num(focus, MILL_PER_SECOND)
    const visitMax = str2Num(visit)
    return {
        date: date.toRangeStr(),
        focusRange: [, focusMax],
        timeRange: [, visitMax],
    }
}

const str2Num = (str: string | undefined, multiplier?: number): number | undefined => {
    if (!str) return undefined
    let num = Number(str)
    if (isNaN(num)) return undefined
    return multiplier !== undefined ? num * multiplier : num
}

const _default = defineComponent<{}>(() => {
    const { refreshMemory } = useDataMemory()
    const { today } = useDayOffset()
    const onDelete = async (option: FilterOption) => {
        const q = buildClearStatQuery(option, today.value)
        if (!q) return Message.warning("Param error")
        const siteRows = await listSiteStats({ ...q, virtual: true, remote: false })
        const groupRows = await listGroupStats(q)

        const count = siteRows.length + groupRows.length
        if (!count) return

        const confirmMsg = t(msg => msg.dataManage.deleteConfirm, { count })
        ElMessageBox.confirm(confirmMsg, {
            cancelButtonText: t(msg => msg.button.cancel),
            confirmButtonText: t(msg => msg.button.confirm),
        }).then(async () => {
            await batchDeleteStats([...siteRows, ...groupRows])
            Message.success(t(msg => msg.operation.successMsg))
            refreshMemory?.()
        }).catch(() => { })
    }

    return () => (
        <ElCard style={{ width: '100%' } satisfies StyleValue}>
            <DataManageAlert text={msg => msg.dataManage.operationAlert} />
            <ClearFilter onDelete={onDelete} />
        </ElCard>
    )
})

export default _default