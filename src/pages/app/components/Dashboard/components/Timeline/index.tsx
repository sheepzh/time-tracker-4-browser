import { sendMsg2Runtime } from '@api/sw/common'
import { ChartTitle, TitleRadio } from '@app/components/Dashboard/ChartTitle'
import DashboardCard from '@app/components/Dashboard/DashboardCard'
import { t } from '@app/locale'
import { Collection, Files, Link } from '@element-plus/icons-vue'
import { localRef, useDayOffset, useRequest } from '@hooks'
import { createStringUnionGuard } from 'typescript-guard'
import { defineComponent, type Component } from 'vue'
import TimelineChart from './Chart'
import Summary from './Summary'

const TIMELINE_DAY_COUNT = 3

const MERGE_CONFIG: Record<tt4b.timeline.MergeMethod, Component> = {
    none: Files,
    domain: Link,
    cate: Collection,
}

const isMerge = createStringUnionGuard<tt4b.timeline.MergeMethod>('cate', 'domain', 'none')

const Timeline = defineComponent<{ height: number }>(({ height }) => {
    const merge = localRef<tt4b.timeline.MergeMethod>('dashboard-timeline-merge', isMerge, 'none')
    const { today, dayStart } = useDayOffset()
    const { data } = useRequest(async () => {
        const dateRange = today.value.rangeTo(1 - TIMELINE_DAY_COUNT)
        const dayStartVal = dayStart.value
        const activities = await sendMsg2Runtime('timeline.list', {
            start: dateRange.start.startTime(dayStart.value), merge: merge.value,
        })
        return { dateRange, activities, dayStart: dayStartVal }
    }, { defaultValue: { dateRange: today.value.rangeTo(0), activities: [], dayStart: dayStart.value } })

    return () => <>
        <DashboardCard flex='3 1 480px' height={height}>
            <div class='flex flex-col h-full gap-1.5'>
                <ChartTitle>
                    <div class='flex justify-between'>
                        <div class='flex items-center'>
                            {t(msg => msg.dashboard.timeline.title, { n: TIMELINE_DAY_COUNT })}
                        </div>
                        <TitleRadio
                            modelValue={merge.value}
                            onChange={val => isMerge(val) && (merge.value = val)}
                            options={Object.entries(MERGE_CONFIG).map(([value, icon]) => ({ value, icon }))}
                        />
                    </div>
                </ChartTitle>
                <TimelineChart data={data.value} merge={merge.value} />
            </div>
        </DashboardCard>
        <DashboardCard flex='1 1 160px' height={height}>
            <Summary data={data.value} />
        </DashboardCard>
    </>
}, { props: ['height'] })

export default Timeline