/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { useCategory } from "@app/context"
import { Download } from "@element-plus/icons-vue"
import { useRemoteValue, useTabGroups } from "@hooks"
import { Icon } from '@pages/ui'
import { ElButton, ElDropdown, ElDropdownItem, ElDropdownMenu } from "element-plus"
import { defineComponent } from "vue"
import { queryAll } from "../common"
import { useRecord } from "../context"
import { exportCsv, exportJson, ExportParam } from "../file-export"

const ALL_FILE_FORMATS = ["json", "csv"] as const
type FileFormat = typeof ALL_FILE_FORMATS[number]

const DownloadFile = defineComponent(() => {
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

    return () => (
        <ElDropdown
            showTimeout={100}
            v-slots={{
                dropdown: () => <ElDropdownMenu>
                    {ALL_FILE_FORMATS.map(f =>
                        <ElDropdownItem onClick={() => handleDownload(f)}>
                            {f}
                        </ElDropdownItem>
                    )}
                </ElDropdownMenu>
            }}
        >
            <ElButton size="small" style={{ width: '30px', height: '30px', padding: '7px' }}>
                <Icon class='px-px text-base'>
                    <Download />
                </Icon>
            </ElButton>
        </ElDropdown>
    )
})

export default DownloadFile