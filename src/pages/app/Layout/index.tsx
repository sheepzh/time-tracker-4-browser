/**
 * Copyright (c) 2021-present Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { initDayOffset, initRemote } from '@hooks'
import { DataLock } from '@pages/components'
import { Scrollbar } from '@pages/ui'
import { defineComponent } from "vue"
import { RouterView } from "vue-router"
import { initAppContext } from "../context"
import HeadNav from "./menu/Nav"
import SideMenu from "./menu/Side"

const _default = defineComponent(() => {
    initAppContext()
    initRemote()
    initDayOffset()

    return () => (
        <div class='flex flex-col box-border h-screen w-screen overflow-hidden'>
            <div class='box-border h-14 shrink-0 lg:hidden'>
                <HeadNav />
            </div>
            <div class='box-border flex min-h-0 min-w-0 flex-1'>
                <div class='box-border h-full w-fit shrink-0 hidden lg:block'>
                    <SideMenu />
                </div>
                <Scrollbar direction='vert' class='h-full flex-1 min-w-0 bg-page scrollbar-gutter-stable'>
                    <DataLock>
                        <RouterView class='p-3 md:p-4 lg:p-5' />
                    </DataLock>
                </Scrollbar>
            </div>
        </div>
    )
})

export default _default