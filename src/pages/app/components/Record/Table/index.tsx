/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { modifySite } from '@api/sw/site'
import Editable from '@app/components/common/Editable'
import HostAlert from '@app/components/common/HostAlert'
import Pagination from '@app/components/common/Pagination'
import { ContentCard } from '@app/Layout/Content'
import { t } from '@app/locale'
import { localReactive, onDocVisible, useManualRequest, useRemoteValue, useRequest, useTabGroups } from '@hooks'
import { cvtGroupColor } from '@pages/styles/variable'
import { Tooltip } from '@pages/ui'
import { ColumnOption, Table } from '@pages/ui/Table'
import { cvt2LocaleDate } from '@pages/util/time'
import { isPageQuery } from '@util/guard'
import { getComposition, isGroup, isSite } from "@util/stat"
import { computed, defineComponent, ref, type ComponentPublicInstance } from "vue"
import { queryPage } from "../common"
import BatchDelete from '../components/BatchDelete'
import CompositionTable from '../components/CompositionTable'
import TooltipSiteList from '../components/TooltipSiteList'
import { useRecord } from "../context"
import Summary from '../Summary'
import type { RecordFilterOption, RecordSort } from "../types"
import { Actions, CateCell, TimeCell } from './cells'

const computeVisible = ({ siteMerge, mergeDate }: RecordFilterOption, list: tt4b.stat.Row[]) => ({
    index: !siteMerge || siteMerge === 'group',
    date: !mergeDate,
    site: !siteMerge || siteMerge === 'domain',
    cate: !siteMerge || siteMerge === 'cate',
    group: siteMerge === 'group',
    run: list.some(r => r.run),
    media: list.some(r => r.media),
})

const _default = defineComponent<{}>(() => {
    const page = localReactive<tt4b.common.PageQuery>('record_table_page', isPageQuery, { num: 1, size: 20 })
    const { sort, filter } = useRecord()
    const remote = useRemoteValue()
    const { groupMap } = useTabGroups()
    const table = ref<ComponentPublicInstance>()
    const { data, refresh, loading } = useRequest(() => queryPage(filter, sort.value, page, remote.value), {
        loadingTarget: () => table.value?.$el,
        defaultValue: { list: [], total: 0 },
    })
    onDocVisible(refresh)

    const { refresh: changeAlias } = useManualRequest((row: tt4b.stat.SiteRow, newAlias: string | undefined) => {
        const { siteKey: { type, host }, iconUrl } = row
        return modifySite({ type, host, alias: newAlias, iconUrl })
    }, { onSuccess: refresh })

    const visible = computed(() => computeVisible(filter, data.value.list))
    const columns = computed<ColumnOption<tt4b.stat.Row, RecordSort['prop']>[]>(() => [
        visible.value.date && {
            sort: 'date',
            label: t(msg => msg.item.date),
            minWidth: 135,
            render: row => cvt2LocaleDate(row.date),
        },
        visible.value.site && [{
            sort: 'host',
            label: t(msg => msg.item.host),
            minWidth: 210,
            render: row => isSite(row) && <Tooltip
                disabled={filter.siteMerge !== 'domain'}
                offset={10}
                placement='left'
                v-slots={{
                    content: () => <TooltipSiteList value={row.mergedRows} />,
                    default: () => <HostAlert value={row.siteKey} iconUrl={row.iconUrl} />,
                }}
            />
        }, {
            label: t(msg => msg.siteManage.column.alias),
            minWidth: 140,
            render: row => isSite(row) && <Editable modelValue={row.alias} onChange={val => changeAlias(row, val)} />,
        }],
        visible.value.group && {
            label: t(msg => msg.item.group),
            width: 140,
            render: row => isGroup(row) && <div class='inline-flex items-center justify-center gap-1'>
                <span
                    class='inline-block size-4.5 rounded'
                    style={{ backgroundColor: cvtGroupColor(groupMap.value[row.groupKey]?.color) }}
                >
                    {groupMap.value[row.groupKey]?.title ?? `ID: ${row.groupKey}`}
                </span>
            </div>,
        },
        visible.value.cate && {
            label: t(msg => msg.siteManage.column.cate),
            minWidth: 140,
            render: r => <CateCell value={r} onChange={refresh} />
        },
        visible.value.run && {
            label: t(msg => msg.item.run),
            minWidth: 130,
            render: row => <TimeCell value={row} dimension='run' />,
        },
        visible.value.media && {
            label: t(msg => msg.item.media),
            minWidth: 130,
            render: row => <TimeCell value={row} dimension='media' />
        }, {
            sort: 'time',
            label: t(msg => msg.item.time),
            width: 'auto',
            fixed: 'right',
            render: row => <Tooltip
                disabled={!remote.value}
                placement='top'
                offset={10}
                v-slots={{
                    default: () => row.time,
                    content: () => <CompositionTable data={getComposition(row, 'time')} />,
                }}
            />,
        }, {
            sort: 'focus',
            label: t(msg => msg.item.focus),
            width: 'auto',
            fixed: 'right',
            render: row => <TimeCell value={row} dimension='focus' />,
        }, {
            label: t(msg => msg.button.operation),
            width: 'auto',
            fixed: 'right',
            render: row => <Actions value={row} onDelete={refresh} />,
        }
    ])

    return () => (
        <ContentCard>
            <Table
                ref={table}
                class='flex-1 min-h-0'
                data={data.value.list}
                columns={columns.value}
                selection={visible.value.index}
                defaultSort={sort.value}
                onSortChange={val => val && (sort.value = val as RecordSort)}
                v-slots={{
                    batch: (list: tt4b.stat.Row[]) => <BatchDelete list={list} />
                }}
            />
            <div class='flex justify-between w-full items-center'>
                <Summary />
                <Pagination
                    disabled={loading.value}
                    defaultValue={page}
                    total={data.value.total}
                    onChange={val => Object.assign(page, val)}
                />
            </div>
        </ContentCard>
    )
})

export default _default
