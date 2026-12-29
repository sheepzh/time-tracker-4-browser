/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { useCategory } from "@app/context"
import { Download } from "@element-plus/icons-vue"
import { useRemoteValue, useTabGroups } from "@hooks"
import { Button, Dropdown, DropdownItem, Icon } from '@pages/ui'
import { defineComponent } from "vue"
import { queryAll } from "../common"
import { useRecord } from "../context"
import { exportCsv, exportJson, ExportParam } from "../file-export"

const ALL_FILE_FORMATS = ["json", "csv"] as const
type FileFormat = typeof ALL_FILE_FORMATS[number]

const DownloadFile = defineComponent<{}>(() => {
    const { sort, filter } = useRecord()
    const remote = useRemoteValue()
    const cate = useCategory()
    const { groupMap } = useTabGroups()

    const handleDownload = async (format: FileFormat) => {
        const rows = await queryAll(filter, remote.value, sort.value)
        const param: ExportParam = {
            rows, filter,
            categories: cate.all,
            groupMap: groupMap.value,
        }
        format === 'json' && exportJson(param)
        format === 'csv' && exportCsv(param)
    }

    return () => <Dropdown v-slots={{
        reference: () => (
            <Button size="small" class='size-7.5! p-1.5!'>
                <Icon class='px-px text-base'><Download /></Icon>
            </Button>
        ),
        default: () => ALL_FILE_FORMATS.map(f =>
            <DropdownItem onClick={() => handleDownload(f)}>
                {f}
            </DropdownItem>
        )
    }} />
})

export default DownloadFile