/**
 * Copyright (c) 2024-present Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { getIconUrl } from "@api/chrome/runtime"
import { t } from '@app/locale'
import { CloseBold, Menu } from "@element-plus/icons-vue"
import { useSwitch } from '@hooks'
import { Icon } from '@pages/ui'
import { defineComponent, h, onBeforeMount, ref, watch } from "vue"
import { useRouter } from "vue-router"
import { indexOfItem, type MenuItem, navMenus } from "./item"
import { handleClick, initTitle } from "./route"

const findTitle = (routePath: string, menus: MenuItem[]): string => {
    const title = menus.find(v => 'route' in v && routePath === v.route)?.title
    return title ? t(title) : ''
}

const _default = defineComponent<{}>(() => {
    const menus = navMenus()
    const router = useRouter()
    const title = ref('')
    const [showMenu, , closeMenu, toggleMenu] = useSwitch(false)
    const handleItemClick = (item: MenuItem) => {
        handleClick(item, router)
        closeMenu()
    }

    const syncRouter = () => {
        const route = router.currentRoute.value
        route && (title.value = findTitle(route.path, menus))
    }

    watch(router.currentRoute, syncRouter)

    onBeforeMount(() => initTitle(router))

    return () => (
        <div class='h-full bg-(--el-menu-bg-color) px-5 text-(--el-menu-text-color)'>
            <div class='flex h-14 items-center justify-between gap-2'>
                <div class='flex min-w-0 items-center gap-5'>
                    <img class='size-6' src={getIconUrl()} />
                    <nav class='flex min-w-0 items-center'>
                        <span class='whitespace-nowrap text-sm font-bold tracking-wide text-fg'>
                            {t(msg => msg.meta.name)}
                        </span>
                        {!!title.value && <>
                            <span class='mx-2 text-sm text-fg-weak'>/</span>
                            <span class='truncate text-sm text-fg-weak'>{title.value}</span>
                        </>}
                    </nav>
                </div>
                <div onClick={toggleMenu}>
                    <Icon class='text-base'>
                        {showMenu.value ? <CloseBold /> : <Menu />}
                    </Icon>
                </div>
            </div>
            <div v-show={showMenu.value} class='absolute left-0 top-14 z-9999 w-screen max-h-[calc(100vh-56px)]'>
                <ul class="m-0 list-none bg-(--el-menu-bg-color) ps-0 pb-2.5">
                    {menus.map(item => (
                        <li
                            key={indexOfItem(item)}
                            class='flex h-12 cursor-pointer items-center gap-1.5 px-5 hover:bg-(--el-menu-hover-bg-color)'
                            onClick={() => handleItemClick(item)}
                        >
                            <span class='flex w-6 justify-center'>
                                <Icon class='text-lg'>{h(item.icon)}</Icon>
                            </span>
                            <span class='truncate text-sm'>{t(item.title)}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
})

export default _default