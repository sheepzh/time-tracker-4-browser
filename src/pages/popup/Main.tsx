import { initDayOffset, initRemote } from '@hooks'
import { DataLock, Flex } from '@pages/components'
import { defineComponent } from "vue"
import { RouterView } from "vue-router"
import Header from "./components/Header"
import Menu from './components/Menu'
import { initPopupContext } from "./context"
import { TOOLBAR_SLOT } from './slot'

const Main = defineComponent(() => {
    initRemote()
    initDayOffset()
    initPopupContext()

    return () => (
        <Flex column width='100%' height='100%' gap={10}>
            <Header />
            <Flex flex={1} height={0}>
                <DataLock>
                    <RouterView />
                </DataLock>
            </Flex>
            <Flex justify="space-between" marginBottom={2} marginInline={1}>
                <Menu />
                <div id={TOOLBAR_SLOT} />
            </Flex>
        </Flex>
    )
})

export default Main
