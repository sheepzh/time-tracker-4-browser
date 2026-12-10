/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { MediaSize, useMediaSize } from "@hooks"
import { Flex } from '@pages/components'
import { defineComponent } from "vue"
import ContentContainer from '../common/ContentContainer'
import BrowsingTrend from './components/BrowsingTrend'
import Calendar from "./components/Calendar"
import Header from './components/Header'
import Indicator from "./components/Indicator"
import Timeline from './components/Timeline'
import TopKVisit from "./components/TopKVisit"
import DashboardCard from './DashboardCard'

const ROW_GUTTER = 15

const _default = defineComponent<{}>(() => {
    const ms = useMediaSize()

    return () => (
        <ContentContainer class="dashboard-container">
            <Header onShare={() => {/* todo */ }} />
            <Flex wrap={ms.value < MediaSize.lg} gap={ROW_GUTTER} shrink={0} style={{ containerType: 'inline-size' }}>
                <DashboardCard
                    order={1}
                    flex={ms.value === MediaSize.xs ? '1 1 100%' : '4 1 200px'}
                >
                    <Indicator />
                </DashboardCard>
                <DashboardCard
                    order={ms.value <= MediaSize.md ? 3 : 2}
                    flex={ms.value <= MediaSize.md ? '1 1 100%' : '10 1 500px'}
                >
                    <BrowsingTrend />
                </DashboardCard>
                <DashboardCard
                    order={ms.value <= MediaSize.md ? 2 : 3}
                    flex={ms.value === MediaSize.xs ? '1 1 100%' : '6 1 300px'}
                >
                    <TopKVisit />
                </DashboardCard>
            </Flex>
            <Flex wrap gap={ROW_GUTTER} shrink={0}>
                <DashboardCard flex='1 1 100%' height={290}>
                    <Calendar />
                </DashboardCard>
                <Timeline height={260} />
            </Flex>
        </ContentContainer>
    )
})

export default _default