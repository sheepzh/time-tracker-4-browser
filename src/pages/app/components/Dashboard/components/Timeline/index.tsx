import DashboardCard from '@app/components/Dashboard/DashboardCard'
import { defineComponent } from 'vue'
import TimelineChart from './Chart'
import Summary from './Summary'
import { initTimelineContext } from './context'

const Timeline = defineComponent<{ height: number }>(({ height }) => {
    initTimelineContext()

    return () => <>
        <DashboardCard flex='3 1 420px' height={height}>
            <TimelineChart />
        </DashboardCard>
        <DashboardCard flex='1 1 420px' height={height}>
            <Summary />
        </DashboardCard>
    </>
}, { props: ['height'] })

export default Timeline