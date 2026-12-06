/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { listSiteStats } from '@api/sw/stat'
import { ChartTitle, TitleRadio } from '@app/components/Dashboard/ChartTitle'
import { durFmt, t } from '@app/locale'
import { localRef, useDayOffset, useRemoteValue, useRequest } from '@hooks'
import { Flex } from '@pages/components'
import { BarChart as BarChartIcon, RoseChart } from '@pages/icons'
import { sum } from '@util/array'
import type { StatDay } from '@util/day'
import { ElSelect } from 'element-plus'
import { createStringUnionGuard, isInt } from 'typescript-guard'
import { defineComponent, type StyleValue } from "vue"
import BarChart from './BarChart'
import PieChart from "./PieChart"
import type { TopKRow } from './types'

const TOP_N = 9

type ViewMode = 'bar' | 'pie'

const isMode = createStringUnionGuard<ViewMode>('bar', 'pie')
const DATE_FMT = durFmt({ days: 'long' })

const query = async (today: StatDay, days: number, remote: boolean) => {
    const range = today.rangeTo(-days)
    const items = await listSiteStats({
        date: range.toRangeStr(),
        remote, mergeDate: true,
        sortKey: 'focus', sortDirection: 'DESC',
    })
    const total = sum(items.map(r => r.focus))
    const top = items.slice(0, TOP_N)
    const rows: TopKRow[] = top.map(({ focus, siteKey: { host }, alias }) => ({
        host, alias,
        value: focus,
        percent: total && focus / total,
        other: false,
    }))
    if (top.length < items.length) {
        const otherItems = items.slice(top.length)
        const other = sum(otherItems.map(r => r.focus))
        other && rows.push({
            value: other,
            percent: total && other / total,
            other: true,
            count: otherItems.length,
        })
    }
    return rows
}

const _default = defineComponent(() => {
    const mode = localRef('dashboard-top-k-mode', isMode, 'bar')
    const day = localRef('dashboard-top-k-day', isInt, 30)
    const remote = useRemoteValue()
    const { today } = useDayOffset()
    const { data } = useRequest(() => query(today.value, day.value, remote.value))

    return () => (
        <Flex column gap={4} height="100%">
            <Flex justify='space-between'>
                <ChartTitle
                    remote={remote.value}
                    text={t(msg => msg.dashboard.topK.title)}
                />
                <Flex align='center' gap={6}>
                    <TitleRadio
                        modelValue={mode.value}
                        onChange={v => isMode(v) && (mode.value = v)}
                        options={[
                            { value: 'bar', icon: BarChartIcon },
                            { value: 'pie', icon: RoseChart },
                        ]}
                    />
                    <ElSelect
                        modelValue={day.value}
                        onChange={v => isInt(v) && (day.value = v)}
                        size='small'
                        style={{ width: '108px', fontWeight: 600 } satisfies StyleValue}
                        options={[7, 30, 90, 180].map(value => ({
                            label: DATE_FMT.format({ days: value }),
                            value,
                        }))}
                    />
                </Flex>
            </Flex>
            <Flex flex={1} style={{ minHeight: 0 }}>
                {mode.value === 'bar'
                    ? <BarChart rows={data.value ?? []} />
                    : <PieChart rows={data.value ?? []} />
                }
            </Flex>
        </Flex>
    )
})

export default _default