/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { Flex } from '@pages/components'
import { getPaginationIconProps } from "@pages/element-ui/rtl"
import { ElPagination } from "element-plus"
import type { FunctionalComponent } from 'vue'

type Props = {
    disabled?: boolean
    defaultValue: tt4b.common.PageQuery
    total: number
    onChange?: (val: tt4b.common.PageQuery) => void
}

const Pagination: FunctionalComponent<Props> = ({ disabled, defaultValue, total, onChange }) => (
    <Flex justify="center" align="center">
        <ElPagination
            disabled={disabled}
            {...getPaginationIconProps()}
            pageSizes={[10, 20, 50]}
            defaultCurrentPage={defaultValue.num}
            defaultPageSize={defaultValue.size}
            layout={total <= defaultValue.size ? "total, sizes" : "total, sizes, prev, pager, next, jumper"}
            total={total}
            onChange={(num, size) => onChange?.({ num, size })}
        />
    </Flex>
)
Pagination.displayName = 'Pagination'

export default Pagination