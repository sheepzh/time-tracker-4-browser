/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { ContentContainer } from '@app/Layout/Content'
import { useXsState } from '@hooks'
import { defineComponent } from 'vue'
import DownloadFile from './components/DownloadFile'
import { initRecordContext } from "./context"
import Filter from "./Filter"
import List from "./List"
import Table from "./Table"

const _default = defineComponent<{}>(() => {
    const { comp } = initRecordContext()
    const isXs = useXsState()

    return () => <ContentContainer v-slots={{
        filter: () => <Filter />,
        action: () => <DownloadFile />,
        default: () => isXs.value ? <List ref={comp} /> : <Table ref={comp} />
    }} />
})

export default _default
