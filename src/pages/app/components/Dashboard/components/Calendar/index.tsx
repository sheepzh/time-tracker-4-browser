/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { createTabAfterCurrent } from "@api/chrome/tab"
import { listSiteStats } from '@api/sw/stat'
import { ChartTitle } from '@app/components/Dashboard/ChartTitle'
import { t } from "@app/locale"
import { RECORD_ROUTE, type RecordQuery } from '@app/router/constants'
import { isCalendarValue } from '@app/util/echarts'
import { useDayOffset, useEcharts, useRemoteValue } from "@hooks"
import { Flex } from '@pages/components'
import { fmtDur } from '@pages/util/time'
import { groupBy, sum } from "@util/array"
import { getAppPageUrl } from "@util/constant/url"
import { StatDay } from '@util/day'
import { computed, defineComponent } from "vue"
import Wrapper, { type BizOption } from "./Wrapper"

const titleText = (option: BizOption | undefined, yearAgo: StatDay) => {
    const { value = {} } = option ?? {}
    const s = yearAgo.toString()
    const total = Object.entries(value).reduce((sum, [d, v]) => d.localeCompare(s) >= 0 ? sum + v : sum, 0)
    const duration = fmtDur(total, { format: 'auto', fraction: 0 })
    return t(msg => msg.dashboard.calendar.title, { duration })
}

function handleClick(value: unknown): void {
    if (!isCalendarValue(value) || value[2] <= 0) return
    const day = value[3]
    const url = getAppPageUrl(RECORD_ROUTE, { ds: day, de: day } satisfies RecordQuery)
    createTabAfterCurrent(url)
}

const _default = defineComponent<{}>(() => {
    const remote = useRemoteValue()
    const { today, weekStart } = useDayOffset()
    const yearAgo = computed(() => today.value.addDays(-365))
    const { elRef, data } = useEcharts(Wrapper, async () => {
        const dateRange = yearAgo.value.weekStart(weekStart.value).rangeTo(today.value)
        const items = await listSiteStats({ date: dateRange.toRangeStr(), sortKey: 'date', remote: remote.value })
        const value = groupBy(items, i => i.date, list => sum(list.map(i => i.focus)))
        return { value, dateRange, weekStart: weekStart.value }
    }, {
        afterInit(ew) {
            const supportClick = !window.matchMedia("(any-pointer:coarse)").matches
            supportClick && ew.instance?.on("click", params => handleClick(params.value))
        },
    })

    return () => (
        <Flex height="100%" gap={4} column>
            <ChartTitle text={titleText(data.value, yearAgo.value)} remote={remote.value} />
            <div ref={elRef} style={{ flex: 1 }} />
        </Flex>
    )
})

export default _default