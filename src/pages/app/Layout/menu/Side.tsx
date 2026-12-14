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
import { Box, Flex, Img } from '@pages/components'
import { textColor } from '@pages/styles/variable'
import { isRtl } from '@util/document'
import { ElCollapseTransition, ElIcon, ElMenu, ElMenuItem, ElMenuItemGroup, ElScrollbar, ElText, ElTooltip, useNamespace } from "element-plus"
import { isBoolean } from 'typescript-guard'
import { defineComponent, h, nextTick, onMounted, type Ref, ref, type StyleValue } from "vue"
import { type Router, useRouter } from "vue-router"
import { indexOfItem, menuGroups, type MenuItem } from "./item"
import { handleClick, initTitle } from "./route"
import { colorMenu } from './style'

const useStyle = () => {
    const menuNs = useNamespace('menu')
    const iconNs = useNamespace('icon')

    return css`
        & .${menuNs.b()} {
            border: none;
        }
        & .${menuNs.b()}:not(.${menuNs.m('collapse')}) {
            width: 208px;
        }
        & .${menuNs.b('item')} .${iconNs.b()} {
            height: 1em;
            line-height: 0.83em;
        }
        & .${menuNs.b('item')}.is-active {
            background: #2f6bff;
            color: var(--el-color-white);
            font-weight: 600;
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
        style={{ borderRadius: '8px', marginBlock: '2px' }}
        v-slots={{
            default: () => (
                <ElIcon size={18} style={{ lineHeight: '.83em' }}>
                    {h(item.icon)}
                </ElIcon>
            ),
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
            class={cls} column height
            color='text-primary' bgColor={`var(${colorMenu('bg')})`}
        >
            <Flex
                align='center' gap={10}
                justify={collapsed.value ? 'center' : undefined}
                padding='20px 22px'
            >
                <Img size={32} src={getIconUrl()} />
                <span
                    v-show={!collapsed.value}
                    style={{ letterSpacing: '.2px', fontWeight: 700, fontSize: 'var(--el-font-size-medium)' }}
                >
                    {t(msg => msg.meta.name)}
                </span>
            </Flex>
            <ElScrollbar
                style={{ flex: 1, padding: '0px 12px' }}
                viewStyle={{ display: 'flex', justifyContent: 'center' } satisfies StyleValue}
            >
                <ElMenu
                    collapse={collapsed.value}
                    defaultActive={curr.value}
                    style={{
                        border: 'none',
                        '--el-menu-item-height': '40px',
                        '--el-menu-base-level-padding': collapsed.value ? '8px' : '10px',
                    } satisfies StyleValue}
                >
                    {collapsed.value
                        ? menus.flatMap(g => g.children).map(item => renderItem(item, router, curr))
                        : menus.map(({ children, title }) => <ElMenuItemGroup v-slots={{
                            title: () => <Box
                                as='span'
                                padding='12px var(--el-menu-base-level-padding) 6px 0'
                                fontSize={12}
                                fontWeight={600}
                                textTransform='uppercase'
                                style={{ letterSpacing: '.8px' }}
                                color={`var(${textColor('secondary')})`}
                            >
                                {t(title)}
                            </Box>,
                            default: () => children.map(item => renderItem(item, router, curr)),
                        }} />
                        )}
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
                    placement='right'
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
        </Flex >
    )
})

export default _default