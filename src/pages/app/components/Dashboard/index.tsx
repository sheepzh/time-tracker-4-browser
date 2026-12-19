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
import { DashboardCard } from './components/common'

const _default = defineComponent<{}>(() => {
    return () => (
        <ContentContainer>
            <div class='flex flex-col gap-4 pb-5'>
                <Header onShare={() => {/* todo */ }} />
                <div class='flex gap-4 contain-inline-size shrink-0 flex-wrap xl:flex-nowrap'>
                    <DashboardCard class='grow shrink basis-full md:grow-4 md:shrink md:basis-50 order-1 h-75'>
                        <Indicator />
                    </DashboardCard>
                    <DashboardCard class='grow shrink basis-full xl:grow-10 xl:shrink xl:basis-125 xl:flex-[10_1_500px] order-3 xl:order-2 h-75'>
                        <BrowsingTrend />
                    </DashboardCard>
                    <DashboardCard class='grow shrink basis-full md:grow-6 md:shrink md:basis-75 order-2 xl:order-3 h-75'>
                        <TopKVisit />
                    </DashboardCard>
                </div>
                <DashboardCard>
                    <Calendar />
                </DashboardCard>
                <Timeline />
            </div>
        </ContentContainer>
    )
})

export default _default