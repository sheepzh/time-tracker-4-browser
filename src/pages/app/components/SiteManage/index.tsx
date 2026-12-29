/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { ContentContainer } from '@app/Layout/Content'
import { useShadow, useXsState } from '@hooks'
import { defineComponent, Fragment, ref } from 'vue'
import { initSiteManage } from './context'
import Filter from "./Filter"
import List from './List'
import { Modify, type ModifyInstance } from './Modify'
import Table from "./Table"

export default defineComponent<{}>(() => {
    initSiteManage()
    const isXs = useXsState()
    const [key, _, refresh] = useShadow(() => Date.now())
    const modify = ref<ModifyInstance>()

    return () => <ContentContainer v-slots={{
        filter: () => <Filter />,
        default: () => <Fragment key={key.value}>
            {isXs.value ? <List /> : <Table />}
            <Modify ref={modify} onSave={refresh} />
        </Fragment>,
    }} />
})
