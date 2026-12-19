/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import CompositionTable from '@app/components/Record/components/CompositionTable'
import { useRecord } from '@app/components/Record/context'
import type { RowData } from '@app/components/Record/types'
import { t } from '@app/locale'
import { Histogram } from '@element-plus/icons-vue'
import { localRef, useRemoteValue } from '@hooks'
import { fmtDur } from '@pages/util/time'
import { stopPropagationAfter } from '@util/document'
import { getComposition, isDimension } from "@util/stat"
import { Effect, ElButton, ElProgress, ElTableColumn, ElText, ElTooltip } from "element-plus"
import { isBoolean } from 'typescript-guard'
import { defineComponent } from "vue"

type Props = {
    dimension: tt4b.core.Dimension | tt4b.core.DimensionOptional
    sortable?: boolean
    max?: number
}

const TimeColumn = defineComponent<Props>(props => {
    const { filter } = useRecord()
    const remote = useRemoteValue()
    const bar = localRef(`record_time_bar_${props.dimension}`, isBoolean, false)
    const formatter = (focus: number | undefined): string => fmtDur(focus, { format: filter.timeFormat })
    return () => (
        <ElTableColumn
            prop={props.dimension}
            label={t(msg => msg.item[props.dimension])}
            minWidth={130}
            align="center"
            sortable={props.sortable ?? 'custom'}
            v-slots={{
                header: () => <>
                    {t(msg => msg.item[props.dimension])}
                    {!!props.max && <ElButton
                        link size='small' icon={Histogram}
                        type={bar.value ? 'primary' : 'info'}
                        style={{ order: 1, flex: 'none' }}
                        onClick={ev => stopPropagationAfter(ev, () => bar.value = !bar.value)}
                    />}
                </>,
                default: ({ row }: RowData) => (
                    <ElTooltip
                        disabled={!bar.value && !(remote.value && isDimension(props.dimension))}
                        placement="top"
                        effect={Effect.LIGHT}
                        offset={10}
                        v-slots={{
                            default: () => props.max && bar.value ? (
                                <ElProgress
                                    percentage={Math.max((row[props.dimension] ?? 0) / props.max * 100, 2)}
                                    showText={false}
                                    strokeWidth={8}
                                />
                            ) : formatter(row[props.dimension]),
                            content: () => props.max && bar.value
                                ? <ElText>{formatter(row[props.dimension])}</ElText>
                                : <CompositionTable
                                    formatter={formatter}
                                    data={isDimension(props.dimension) ? getComposition(row, props.dimension) : []}
                                />,
                        }}
                    />
                ),
            }}
        />
    )
}, { props: ['dimension', 'sortable', 'max'] })

export default TimeColumn