/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { defineComponent } from "vue"
import ContentContainer from '../common/ContentContainer'
import BrowsingTrend from './components/BrowsingTrend'
import Calendar from "./components/Calendar"
import Header from './components/Header'
import Indicator from "./components/Indicator"
import Timeline from './components/Timeline'
import TopKVisit from "./components/TopKVisit"
import DashboardCard from './DashboardCard'

const _default = defineComponent<{}>(() => {
    return () => (
        <ContentContainer>
            <div class='flex flex-col gap-4'>
                <Header onShare={() => {/* todo */ }} />
                <div class='flex gap-4 contain-inline-size shrink-0 flex-wrap lg:flex-nowrap'>
                    <DashboardCard class='flex-[4_1_200px] sm:flex-[1_1_100%] order-1 h-75'>
                        <Indicator />
                    </DashboardCard>
                    <DashboardCard class='flex-[1_1_100%] md:flex-[10_1_500px] order-3 md:order-2 h-75'>
                        <BrowsingTrend />
                    </DashboardCard>
                    <DashboardCard class='flex-[6_1_200px] sm:flex-[1_1_100%] order-2 md:order-3 h-75'>
                        <TopKVisit />
                    </DashboardCard>
                </div>
                <DashboardCard>
                    <Calendar />
                </DashboardCard>
                <div class='flex flex-wrap gap-4 shrink-0'>
                    <Timeline height={260} />
                </div>
            </div>
        </ContentContainer>
    )
})

export default _default