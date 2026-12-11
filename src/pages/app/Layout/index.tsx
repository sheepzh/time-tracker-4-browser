/**
 * Copyright (c) 2021-present Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { initDayOffset, initRemote, MediaSize, useMediaSize } from '@hooks'
import { DataLock } from '@pages/components'
import { ElAside, ElContainer, ElHeader, ElScrollbar } from "element-plus"
import { computed, defineComponent, type StyleValue } from "vue"
import { RouterView } from "vue-router"
import { initAppContext } from "../context"
import HeadNav from "./menu/Nav"
import SideMenu from "./menu/Side"

const _default = defineComponent(() => {
    const { layout } = initAppContext()
    initRemote()
    initDayOffset()

    const mediaSize = useMediaSize()
    const padding = computed(() => {
        switch (mediaSize.value) {
            case MediaSize.xl:
            case MediaSize.lg: return '36px'
            case MediaSize.md: return '28px'
            default: return '20px'
        }
    })

    return () => (
        <ElContainer style={{ height: '100vh', width: '100vw', overflow: 'hidden' } satisfies StyleValue}>
            <ElHeader
                v-show={layout.value === 'nav'}
                style={{ padding: 0, height: 'fit-content' } satisfies StyleValue}
            >
                <HeadNav />
            </ElHeader>
            <ElContainer style={{ minHeight: 0 } satisfies StyleValue}>
                <ElAside v-show={layout.value === 'sidebar'} style={{ width: 'fit-content' }}>
                    <SideMenu />
                </ElAside>
                <ElScrollbar
                    style={{ flex: 1, minWidth: 0, background: 'var(--el-bg-color-page)' } satisfies StyleValue}
                    viewStyle={{ height: '100%' }}
                >
                    <DataLock>
                        <RouterView style={{ padding: padding.value }} />
                    </DataLock>
                </ElScrollbar>
            </ElContainer>
        </ElContainer>
    )
})

export default _default