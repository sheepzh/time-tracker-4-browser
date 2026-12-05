import { durFmt, t } from '@app/locale'
import { localRef, useRemoteValue } from '@hooks'
import { Flex } from '@pages/components'
import { ElRadioButton, ElRadioGroup } from 'element-plus'
import { createStringUnionGuard } from 'typescript-guard'
import { defineComponent } from 'vue'
import ChartTitle from '../../ChartTitle'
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
        <Flex height='100%' column gap={6}>
            <Flex align='center' justify='space-between' gap={8} wrap>
                <Flex align='center' gap={8}>
                    <ChartTitle
                        remote={remote.value}
                        text={t(msg => msg.dashboard.browsing.title)}
                    />
                    <span id={DELTA_SLOT} style={{ display: 'contents' }} />
                </Flex>
                <ElRadioGroup
                    size='small'
                    style={{ flexShrink: 0 }}
                    modelValue={mode.value}
                    onChange={v => isMode(v) && (mode.value = v)}
                >
                    <ElRadioButton value='daily'>{MODE_FMT.format({ days: DAILY_SPAN })}</ElRadioButton>
                    <ElRadioButton value='weekly'>{MODE_FMT.format({ months: 6 })}</ElRadioButton>
                </ElRadioGroup>
            </Flex>
            {mode.value === 'daily' ? <DailyChart /> : <WeeklyChart />}
        </Flex>
    )
})

export default BrowsingTrend