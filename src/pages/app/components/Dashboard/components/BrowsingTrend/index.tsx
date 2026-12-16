import { ChartTitle, TitleRadio } from '@app/components/Dashboard/ChartTitle'
import { durFmt, t } from '@app/locale'
import { localRef, useRemoteValue } from '@hooks'
import { createStringUnionGuard } from 'typescript-guard'
import { defineComponent } from 'vue'
import { DELTA_SLOT } from './common'
import DailyChart, { DAILY_SPAN } from './DailyChart'
import WeeklyChart from './WeeklyChart'

type Mode = 'daily' | 'weekly'
const isMode = createStringUnionGuard<Mode>('daily', 'weekly')

const MODE_FMT = durFmt({ style: 'long' })

const BrowsingTrend = defineComponent<{}>(() => {
    const remote = useRemoteValue()
    const mode = localRef<Mode>('dashboard-browsing-mode', isMode, 'daily')

    return () => (
        <div class='flex h-full flex-col gap-1.5'>
            <div class='flex items-center justify-between flex-wrap gap-2'>
                <div class='flex items-center gap-2'>
                    <ChartTitle
                        remote={remote.value}
                        text={t(msg => msg.dashboard.browsing.title)}
                    />
                    <span id={DELTA_SLOT} class='contents' />
                </div>
                <TitleRadio
                    modelValue={mode.value}
                    onChange={v => isMode(v) && (mode.value = v)}
                    options={[
                        { value: 'daily', label: MODE_FMT.format({ days: DAILY_SPAN }) },
                        { value: 'weekly', label: MODE_FMT.format({ months: 6 }) },
                    ]}
                />
            </div>
            {mode.value === 'daily' ? <DailyChart /> : <WeeklyChart />}
        </div>
    )
})

export default BrowsingTrend