/**
 * Copyright (c) 2021-present Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { css } from '@emotion/css'
import { ElCard, useNamespace } from "element-plus"
import type { FunctionalComponent } from "vue"
import ContentCard from "./ContentCard"

export const FilterContainer: FunctionalComponent = (_, ctx) => {
    const btnNs = useNamespace('button')
    const clz = css`
        padding-block: 18px;
        user-select: none;

        & .${btnNs.b()}+.${btnNs.b()} {
            margin-inline-start: 0px;
        }
    `
    return <ElCard bodyClass={clz} v-slots={ctx.slots} />
}

const ContentContainer: FunctionalComponent<{}> = (_, { slots: { default: children, filter, content } }) => (
    <div class='flex flex-col flex-1 w-full min-h-0 box-border gap-3.5'>
        {!!filter && <FilterContainer>{filter()}</FilterContainer>}
        {!!children && <div class='flex flex-col gap-3.5 flex-1 min-h-0 w-full'>{children()}</div>}
        {!children && content && <ContentCard>{content()}</ContentCard>}
    </div>
)

export default ContentContainer