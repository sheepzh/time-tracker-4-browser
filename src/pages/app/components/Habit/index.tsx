/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { defineComponent } from "vue"
import ContentContainer, { FilterContainer } from '../common/ContentContainer'
import HabitFilter from "./HabitFilter"
import Period from "./Period"
import Site from "./Site"
import { initHabit } from "./context"

const _default = defineComponent(() => {
    initHabit()

    return () => (
        <ContentContainer>
            <FilterContainer>
                <HabitFilter />
            </FilterContainer>
            <Site />
            <Period />
        </ContentContainer>
    )
})

export default _default
