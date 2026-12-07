/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import RemoteFloat from '@app/Layout/RemoteFloat'
import { isTranslatingLocale, locale, t } from "@app/locale"
import { HELP_ROUTE } from '@app/router/constants'
import { MediaSize, useMediaSize, useRequest } from "@hooks"
import { Flex } from '@pages/components'
import { rateClicked, recommendRate } from '@pages/util/rate'
import { REVIEW_PAGE } from "@util/constant/url"
import { ElScrollbar } from "element-plus"
import { defineComponent, type FunctionalComponent } from "vue"
import { useRouter } from "vue-router"
import ContentContainer from '../common/ContentContainer'
import BrowsingTrend from './components/BrowsingTrend'
import Calendar from "./components/Calendar"
import Header from './components/Header'
import Indicator from "./components/Indicator"
import Timeline from './components/Timeline'
import TopKVisit from "./components/TopKVisit"
import DashboardCard from './DashboardCard'

const ROW_GUTTER = 15

const Link: FunctionalComponent<{ onClick?: NoArgCallback }> = ({ onClick }, ctx) => (
    <Flex
        width="100%"
        cursor="pointer"
        color="text-primary"
        justify="center"
        align="center"
        fontSize={14}
        onClick={onClick}
        v-slots={ctx.slots}
    />
)

const _default = defineComponent<{}>(() => {
    const router = useRouter()
    const jump2Help = () => router.push({ path: HELP_ROUTE })
    const isNotEnOrZhCn = locale !== "en" && locale !== "zh_CN"
    const showHelp = isTranslatingLocale() || isNotEnOrZhCn
    const { data: showRate, refresh } = useRequest(recommendRate)
    const onRateClicked = () => {
        rateClicked()
        refresh()
    }

    const ms = useMediaSize()

    return () => (
        <ElScrollbar>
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
                <Flex v-show={showHelp || showRate.value}>
                    {showRate.value ? (
                        <Link>
                            🌟 {t(msg => msg.about.text.greet)}&ensp;
                            <a
                                href={REVIEW_PAGE}
                                target="_blank"
                                onClick={onRateClicked}
                                style={{ color: 'inherit' }}
                            >
                                {t(msg => msg.about.text.rate)}
                            </a>
                        </Link>
                    ) : (
                        <Link onClick={jump2Help}>
                            💡 Help us translate this extension/addon into your native language!
                        </Link>
                    )}
                </Flex>
            </ContentContainer>
            <RemoteFloat />
        </ElScrollbar>
    )
})

export default _default