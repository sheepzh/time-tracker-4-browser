/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { MediaSize, useMediaSize } from '@hooks'
import { Flex } from '@pages/components'
import { computed, defineComponent } from "vue"
import ContentContainer from '../common/ContentContainer'
import ClearPanel from './ClearPanel'
import MemoryInfo from "./MemoryInfo"
import Migration from "./Migration"
import { initDataManage } from "./context"

export default defineComponent(() => {
    initDataManage()
    const mediaSize = useMediaSize()
    const ltSm = computed(() => mediaSize.value < MediaSize.sm)

    return () => (
        <ContentContainer>
            <Flex column gap={22}>
                <Flex gap={22} align='start' column={ltSm.value}>
                    <Flex flex={5} width='100%' style={{ minWidth: 0 }}>
                        <Migration />
                    </Flex>
                    <Flex flex={5} width='100%' style={{ minWidth: 0 }}>
                        <MemoryInfo />
                    </Flex>
                </Flex>
                <ClearPanel />
            </Flex>
        </ContentContainer>
    )
})