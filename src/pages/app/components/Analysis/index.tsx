/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { Flex } from '@pages/components'
import { defineComponent } from "vue"
import ContentContainer, { FilterContainer } from '../common/ContentContainer'
import { TimeFormatFilter } from '../common/filter'
import Summary from "./components/Summary"
import TargetSelect from './components/TargetSelect'
import Trend from "./components/Trend"
import { initAnalysis } from "./context"

const _default = defineComponent(() => {
    const { loading, timeFormat: tf } = initAnalysis()

    return () => (
        <ContentContainer>
            <FilterContainer>
                <Flex gap={10}>
                    <TargetSelect />
                    <TimeFormatFilter modelValue={tf.value} onChange={v => tf.value = v} />
                </Flex>
            </FilterContainer>
            <Summary v-loading={loading.value} />
            <Trend v-loading={loading.value} />
        </ContentContainer>
    )
})

export default _default
