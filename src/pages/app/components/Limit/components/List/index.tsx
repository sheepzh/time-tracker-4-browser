/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { useLimitData } from "@app/components/Limit/context"
import { ScrollList } from '@pages/ui'
import { defineComponent } from "vue"
import Card from "./Card"

const _default = defineComponent<{}>(() => {
    const { list } = useLimitData()

    return () => (
        <ScrollList
            data={list.value}
            v-slots={(row: tt4b.limit.Item) => <Card value={row} />}
        />
    )
})

export default _default
