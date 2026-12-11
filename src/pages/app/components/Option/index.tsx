/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { MediaSize, useMediaSize } from '@hooks'
import { defineComponent } from "vue"
import Select from "./Select"
import Tabs from "./Tabs"

const _default = defineComponent<{}>(() => {
    const mediaSize = useMediaSize()

    return () => mediaSize.value <= MediaSize.sm ? <Select /> : <Tabs />
})

export default _default