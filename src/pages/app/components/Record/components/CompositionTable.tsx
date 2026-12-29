/**
 * Copyright (c) 2023 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { ptFmt, t } from '@app/locale'
import { Table, type ColumnOption } from '@pages/ui'
import { sum } from "@util/array"
import type { FunctionalComponent } from "vue"

type Row = {
    name: string
    value: number
    percent?: string
}

function computeRows(data: tt4b.stat.RemoteCompositionVal[]): Row[] {
    const rows: Row[] = data.map(e => typeof e === 'number'
        ? { name: t(msg => msg.record.remoteReading.table.localData), value: e }
        : { name: e.cname ?? e.cid, value: e.value }
    )
    const total = sum(rows.map(row => row.value))
    const fmt = ptFmt(2)
    total && rows.forEach(row => row.percent = fmt.format(row.value / total))
    rows.sort((a, b) => b.value - a.value)
    return rows
}

type Props = {
    data: tt4b.stat.RemoteCompositionVal[]
    formatter?: (val: number) => string
}

const CompositionTable: FunctionalComponent<Props> = ({ data, formatter }) => (
    <div class='w-100'>
        <Table
            data={computeRows(data)}
            size='small'
            columns={[{
                label: t(msg => msg.record.remoteReading.table.client),
                render: r => r.name,
                width: 150,
            }, {
                label: t(msg => msg.record.remoteReading.table.value),
                render: ({ value }) => formatter?.(value) ?? value,
                width: 150,
            }, {
                label: t(msg => msg.record.remoteReading.table.percentage),
                render: r => r.percent,
                width: 100,
            }] satisfies ColumnOption<Row>}
        />
    </div>
)

export default CompositionTable