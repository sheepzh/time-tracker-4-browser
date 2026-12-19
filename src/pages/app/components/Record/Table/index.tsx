/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { modifySite } from '@api/sw/site'
import ContentCard from '@app/components/common/ContentCard'
import Editable from '@app/components/common/Editable'
import HostAlert from '@app/components/common/HostAlert'
import Pagination, { useStoredPage } from '@app/components/common/Pagination'
import TableSelection from '@app/components/common/TableSelection'
import { t } from '@app/locale'
import { useDocumentVisibility, useManualRequest, useRemoteValue, useRequest, useState } from '@hooks'
import { Flex } from '@pages/components'
import { cvt2LocaleDate } from '@pages/util/time'
import { identifySiteKey } from '@util/site'
import { getAlias, getComposition, isSite } from "@util/stat"
import { Effect, ElTable, ElTableColumn, ElText, ElTooltip, type TableInstance } from "element-plus"
import { createObjectGuard, createStringUnionGuard, isAny } from 'typescript-guard'
import { computed, defineComponent, ref, watch, type FunctionalComponent } from "vue"
import { queryPage } from "../common"
import BatchDelete from '../components/BatchDelete'
import CompositionTable from '../components/CompositionTable'
import TooltipSiteList from '../components/TooltipSiteList'
import { useRecord, useSummary } from "../context"
import type { DisplayComponent, RecordFilterOption, RecordSort, RowData, SiteMerge } from "../types"
import CateColumn from "./columns/CateColumn"
import GroupColumn from "./columns/GroupColumn"
import OperationColumn from "./columns/OperationColumn"
import TimeColumn from "./columns/TimeColumn"

const computeVisible = ({ siteMerge, mergeDate }: RecordFilterOption, list: tt4b.stat.Row[]) => ({
    index: !siteMerge || siteMerge === 'group',
    date: !mergeDate,
    site: !siteMerge || siteMerge === 'domain',
    cate: !siteMerge || siteMerge === 'cate',
    group: siteMerge === 'group',
    run: list.some(r => r.run),
    media: list.some(r => r.media),
})

const isRecordSort = createObjectGuard<RecordSort>({
    order: createStringUnionGuard<RecordSort['order']>('ascending', 'descending'),
    prop: createStringUnionGuard<RecordSort['prop']>('date', 'host', 'focus', 'time'),
    init: isAny,
    silent: isAny,
})

const HostCell: FunctionalComponent<{ row: tt4b.stat.Row, merge?: SiteMerge }> = ({ row, merge }) => isSite(row) ? (
    <Flex key={identifySiteKey(row.siteKey)} justify="center">
        <ElTooltip
            disabled={merge !== 'domain'}
            effect={Effect.LIGHT}
            offset={10}
            placement="left"
            v-slots={{
                content: () => <TooltipSiteList modelValue={row.mergedRows} />,
                default: () => <HostAlert value={row.siteKey} iconUrl={row.iconUrl} />,
            }}
        />
    </Flex>
) : null

const _default = defineComponent<{}>((_, ctx) => {
    const page = useStoredPage('record_table')
    const { sort, filter } = useRecord()
    const remote = useRemoteValue()
    const visible = computed(() => computeVisible(filter, data.value.list))
    const { data, refresh, loading } = useRequest(() => queryPage(filter, sort.value, page, remote.value), {
        loadingTarget: () => table.value?.$el,
        defaultValue: { list: [], total: 0 },
    })
    const focusMax = computed(() => Math.max(0, ...data.value.list.map(r => r.focus)))
    const summary = useSummary()
    // Query data if document become visible
    const docVisible = useDocumentVisibility()
    watch(docVisible, () => docVisible.value && refresh())

    const [selection, setSelection] = useState<tt4b.stat.Row[]>([])
    ctx.expose({
        getSelected: () => selection.value,
        refresh,
    } satisfies DisplayComponent)

    const table = ref<TableInstance>()
    // Force to re-layout after merge change
    watch([
        () => filter.mergeDate,
        () => filter.siteMerge,
    ], () => table.value?.doLayout?.())

    const { refresh: changeAlias } = useManualRequest((row: tt4b.stat.SiteRow, newAlias: string | undefined) => {
        const { siteKey: { type, host }, iconUrl } = row
        return modifySite({ type, host, alias: newAlias, iconUrl })
    }, { onSuccess: refresh })

    return () => (
        <ContentCard>
            <Flex gap={23} width="100%" height="100%" column>
                <Flex flex={1} height column>
                    <TableSelection count={selection.value.length}>
                        <BatchDelete />
                    </TableSelection>
                    <ElTable
                        ref={table}
                        data={data.value.list}
                        fit highlightCurrentRow
                        rowClassName={({ row }) => selection.value.includes(row) ? 'current-row' : ''}
                        height="100%"
                        defaultSort={sort.value}
                        onSelection-change={setSelection}
                        onSort-change={val => isRecordSort(val) && (sort.value = val)}
                    >
                        {visible.value.index && (
                            <ElTableColumn
                                key="index"
                                type="selection"
                                align="center"
                                fixed="left"
                            />
                        )}
                        {visible.value.date && (
                            <ElTableColumn
                                key='date'
                                prop={'date' satisfies RecordSort['prop']}
                                label={t(msg => msg.item.date)}
                                minWidth={135}
                                align="center"
                                sortable="custom"
                            >
                                {({ row }: RowData) => cvt2LocaleDate(row.date)}
                            </ElTableColumn>
                        )}
                        {visible.value.site && <>
                            <ElTableColumn
                                prop={'host' satisfies RecordSort['prop']}
                                label={t(msg => msg.item.host)}
                                minWidth={210}
                                sortable="custom"
                                align="center"
                                v-slots={({ row }: RowData) => <HostCell row={row} merge={filter.siteMerge} />}
                            />
                            <ElTableColumn
                                label={t(msg => msg.siteManage.column.alias)}
                                minWidth={140}
                                align="center"
                                v-slots={({ row }: { row: tt4b.stat.Row }) => (
                                    <Editable
                                        modelValue={getAlias(row)}
                                        onChange={newAlias => isSite(row) && changeAlias(row, newAlias)}
                                    />
                                )}
                            />
                        </>}
                        {visible.value.group && <GroupColumn />}
                        {visible.value.cate && <CateColumn onChange={refresh} />}
                        <TimeColumn dimension="focus" max={focusMax.value} />
                        <ElTableColumn
                            prop={'time' satisfies RecordSort['prop']}
                            label={t(msg => msg.item.time)}
                            minWidth={130}
                            align="center"
                            sortable="custom"
                        >
                            {({ row }: RowData) => (
                                <ElTooltip
                                    disabled={!remote.value}
                                    placement="top"
                                    effect={Effect.LIGHT}
                                    offset={10}
                                    v-slots={{
                                        default: () => row.time,
                                        content: () => <CompositionTable data={getComposition(row, 'time')} />,
                                    }}
                                />
                            )}
                        </ElTableColumn>
                        {visible.value.run && <TimeColumn dimension="run" sortable={false} />}
                        {visible.value.media && <TimeColumn dimension="media" sortable={false} />}
                        <OperationColumn onDelete={refresh} />
                    </ElTable>
                </Flex>
                <Flex justify="space-between" width="100%" gap={8} align="center">
                    <ElText v-loading={summary.loading.value}>
                        {t(msg => msg.record.total, { ...summary.data.value })}
                    </ElText>
                    <Pagination
                        disabled={loading.value}
                        defaultValue={page}
                        total={data.value.total}
                        onChange={val => Object.assign(page, val)}
                    />
                </Flex>
            </Flex>
        </ContentCard>
    )
})

export default _default
