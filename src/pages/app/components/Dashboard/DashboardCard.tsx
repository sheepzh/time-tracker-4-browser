/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { cvtPxScale } from '@pages/components'
import { ElCard } from "element-plus"
import type { CSSProperties, FunctionalComponent, StyleValue } from "vue"

type Props = Pick<CSSProperties, 'flex' | 'height' | 'order'> & { class?: string }

const DashboardCard: FunctionalComponent<Props> = ({ class: cls, order, flex, height }, ctx) => (
    <ElCard
        class={cls}
        style={{
            order, flex, minWidth: 0,
            height: cvtPxScale(height ?? 320),
        } satisfies StyleValue}
        bodyStyle={{
            padding: '20px',
            width: '100%',
            height: '100%',
            boxSizing: 'border-box',
            overflow: 'hidden',
            containerType: 'inline-size',
        }}
        v-slots={ctx.slots}
    />
)
DashboardCard.displayName = 'DashboardCard'

export default DashboardCard
