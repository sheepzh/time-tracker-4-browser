/**
 * Copyright (c) 2024-present Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { getIconUrl } from "@api/chrome/runtime"
import { t } from '@app/locale'
import { CloseBold, Menu } from "@element-plus/icons-vue"
import { css } from '@emotion/css'
import { useSwitch } from '@hooks'
import { Box, Flex, Img } from '@pages/components'
import { ElBreadcrumb, ElBreadcrumbItem, ElIcon, ElMenu, ElMenuItem, useNamespace } from "element-plus"
import { defineComponent, h, onBeforeMount, ref, watch } from "vue"
import { useRouter } from "vue-router"
import { indexOfItem, type MenuItem, navMenus } from "./item"
import { handleClick, initTitle } from "./route"
import { colorMenu } from './style'

const HEADER_HEIGHT = 'var(--el-header-height)'

const useStyle = () => {
    const menuNs = useNamespace('menu')
    const containerCls = css`
        height: 100%;
        background: var(${colorMenu('bg')});
        color: var(${colorMenu('text')});
        padding-inline: 20px;
    `
    const menuWrapperCls = css`
        position: absolute;
        top: calc(${HEADER_HEIGHT} - 1px);
        left: 0;
        width: 100vw;
        z-index: 9999;
        max-height: calc(100vh - ${HEADER_HEIGHT});
        & .${menuNs.b()} {
            padding-bottom: 10px;
        }
    `
    return { containerCls, menuWrapperCls }
}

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
    const { containerCls, menuWrapperCls } = useStyle()

    return () => (
        <div class={containerCls}>
            <Flex justify='space-between' align='center' height={HEADER_HEIGHT} gap={8}>
                <Flex gap={20} align='center'>
                    <Img size={24} src={getIconUrl()} />
                    <ElBreadcrumb separator="/">
                        <ElBreadcrumbItem>
                            <Box
                                fontWeight={700} color='text-regular'
                                style={{ letterSpacing: '.2px', whiteSpace: 'nowrap' }}
                            >
                                {t(msg => msg.meta.name)}
                            </Box>
                        </ElBreadcrumbItem>
                        {!!title.value && <ElBreadcrumbItem>
                            <Box
                                color="text-secondary"
                                style={{ textOverflow: 'ellipsis' }}
                            >
                                {title.value}
                            </Box>
                        </ElBreadcrumbItem>}
                    </ElBreadcrumb>
                </Flex>
                <div onClick={toggleMenu}>
                    <ElIcon size="large">
                        {showMenu.value ? <CloseBold /> : <Menu />}
                    </ElIcon>
                </div>
            </Flex>
            <div class={menuWrapperCls} v-show={showMenu.value}>
                <ElMenu>
                    {menus.map(item => (
                        <ElMenuItem index={indexOfItem(item)} onClick={() => handleItemClick(item)}>
                            <ElIcon>{h(item.icon)}</ElIcon>
                            <span>{t(item.title)}</span>
                        </ElMenuItem>
                    ))}
                </ElMenu>
            </div>
        </div>
    )
})

export default _default