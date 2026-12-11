/**
 * Copyright (c) 2021-present Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { getIconUrl, getVersion } from '@api/chrome/runtime'
import { t } from '@app/locale'
import { Expand, Fold } from '@element-plus/icons-vue'
import { css } from '@emotion/css'
import { localRef, useShadow } from '@hooks'
import { Flex, Img } from '@pages/components'
import { colorVariant } from '@pages/styles/variable'
import { isRtl } from '@util/document'
import { ElCollapseTransition, ElIcon, ElMenu, ElMenuItem, ElMenuItemGroup, ElScrollbar, ElText, ElTooltip, useNamespace } from "element-plus"
import { isBoolean } from 'typescript-guard'
import { defineComponent, h, nextTick, onMounted, type Ref, ref } from "vue"
import { type Router, useRouter } from "vue-router"
import { indexOfItem, menuGroups, type MenuItem } from "./item"
import { handleClick, initTitle } from "./route"
import { colorMenu } from './style'

const useStyle = () => {
    const menuNs = useNamespace('menu')
    const iconNs = useNamespace('icon')

    return css`
        & .${menuNs.b()}:not(.${menuNs.m('collapse')}) {
            width: 240px;
        }
        & .${menuNs.b('item')} .${iconNs.b()} {
            height: 1em;
            line-height: 0.83em;
        }
        & .${menuNs.b('item')}.is-active {
            background: var(${colorVariant('primary')})
        }
        & .${menuNs.b()}:not(.${menuNs.m('collapse')}) .${menuNs.b('item')} .${iconNs.b()} {
            padding-inline: 4px;
        }
    `
}

const renderItem = (item: MenuItem, router: Router, curr: Ref<string | undefined>) => (
    <ElMenuItem
        index={indexOfItem(item)}
        onClick={() => handleClick(item, router, curr)}
        v-slots={{
            default: () => <ElIcon size={18}>{h(item.icon)}</ElIcon>,
            title: () => <span>{t(item.title)}</span>,
        }}
    />
)

const _default = defineComponent(() => {
    const router = useRouter()
    const [curr] = useShadow(() => router.currentRoute.value.path)

    onMounted(() => initTitle(router))

    const collapsed = localRef('menu-collapsed', isBoolean, false)
    const tooltipVisible = ref(false)
    const toggle = () => {
        tooltipVisible.value = false
        nextTick(() => collapsed.value = !collapsed.value)
    }
    const cls = useStyle()
    const menus = menuGroups()

    return () => (
        <Flex
            class={cls}
            column height='100vh'
            color='text-primary' bgColor={`var(${colorMenu('bg')})`}
        >
            <Flex
                align='center' gap={10}
                justify={collapsed.value ? 'center' : undefined}
                padding='2px 10px 16px'
            >
                <Img size={32} src={getIconUrl()} />
                <span
                    v-show={!collapsed.value}
                    style={{ letterSpacing: '.2px', fontWeight: 700, fontSize: 'var(--el-font-size-medium)' }}
                >
                    {t(msg => msg.meta.name)}
                </span>
            </Flex>
            <ElScrollbar style={{ flex: 1 }}>
                <ElMenu collapse={collapsed.value} defaultActive={curr.value}>
                    {collapsed.value
                        ? menus.flatMap(g => g.children).map(item => renderItem(item, router, curr))
                        : menus.map(({ children, title }) => (
                            <ElMenuItemGroup title={t(title)}>
                                {children.map(item => renderItem(item, router, curr))}
                            </ElMenuItemGroup>
                        ))}
                </ElMenu>
            </ElScrollbar>
            <Flex
                height={48} gap={5} align='center'
                justify={collapsed.value ? 'center' : undefined}
                paddingInline={collapsed.value ? undefined : 10}
            >
                <ElTooltip
                    visible={tooltipVisible.value}
                    onUpdate:visible={val => tooltipVisible.value = val}
                    effect='dark'
                    transition='el-fade-in-linear'
                    offset={collapsed.value ? 32 : undefined}
                    content={t(msg => msg.button[collapsed.value ? 'expand' : 'collapse'])}
                >
                    <Flex onClick={toggle} cursor='pointer' paddingInline={4}>
                        <ElIcon size={18} color={`var(${colorMenu('text')})`}>
                            {collapsed.value !== isRtl() ? <Expand /> : <Fold />}
                        </ElIcon>
                    </Flex>
                </ElTooltip>
                <ElCollapseTransition>
                    <ElText v-show={!collapsed.value} type='info' size='small'>
                        v{getVersion()}
                    </ElText>
                </ElCollapseTransition>
            </Flex>
        </Flex>
    )
})

export default _default