/**
 * Copyright (c) 2021-present Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { getIconUrl, getVersion } from '@api/chrome/runtime'
import { t } from '@app/locale'
import { Expand, Fold } from '@element-plus/icons-vue'
import { localRef, useShadow } from '@hooks'
import { Icon, Scrollbar, Tooltip } from '@pages/ui'
import { isBoolean } from 'typescript-guard'
import { defineComponent, type FunctionalComponent, h, nextTick, onMounted, ref } from "vue"
import { useRouter } from "vue-router"
import { indexOfItem, menuGroups, type MenuItem } from "./item"
import { handleClick, initTitle } from "./route"

type ItemProps = {
    item: MenuItem
    collapsed?: boolean
    active: boolean
    onSelect: NoArgCallback
}

const Item: FunctionalComponent<ItemProps> = ({ item, collapsed, active, onSelect }) => (
    <li
        class={[
            'my-0.5 flex h-10 cursor-pointer items-center rounded-lg',
            collapsed ? 'justify-center px-2' : 'gap-1 px-2.5',
            active ? 'bg-[#2f6bff] font-semibold text-white' : 'hover:bg-menu-hover',
        ]}
        onClick={() => onSelect()}
    >
        <Icon class={['text-lg', collapsed && 'px-1']}>
            {h(item.icon)}
        </Icon>
        <span v-show={!collapsed} class='truncate text-sm'>{t(item.title)}</span>
    </li>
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
    const menus = menuGroups()

    return () => (
        <div class='flex h-full flex-col bg-(--el-menu-bg-color) text-fg-strong'>
            <div class={['flex items-center gap-2.5 p-[20px_22px]', collapsed.value && 'justify-center']}>
                <img class='size-8' src={getIconUrl()} />
                <span v-show={!collapsed.value} class='text-base font-bold tracking-wide'>
                    {t(msg => msg.meta.name)}
                </span>
            </div>
            <Scrollbar class='flex-1 ps-3 pe-0.5'>
                <div class='flex justify-center'>
                    <ul class={[
                        'm-0 flex min-w-0 list-none flex-col p-0 [transition:width_.2s_ease]',
                        collapsed.value ? 'w-10' : 'w-52',
                    ]}>
                        {collapsed.value ? menus.flatMap(g => g.children).map(item => (
                            <Item
                                key={indexOfItem(item)}
                                item={item}
                                collapsed
                                active={indexOfItem(item) === curr.value}
                                onSelect={() => handleClick(item, router, curr)}
                            />
                        )) : menus.map(({ children, title }, idx) => (
                            <li key={idx} class={idx ? 'mt-3.5' : undefined}>
                                <span class='block pt-3 pb-1.5 pr-2.5 text-xs font-semibold uppercase tracking-wider text-fg-weak'>
                                    {t(title)}
                                </span>
                                <ul class='m-0 list-none p-0'>
                                    {children.map(item => (
                                        <Item
                                            key={indexOfItem(item)}
                                            item={item}
                                            active={indexOfItem(item) === curr.value}
                                            onSelect={() => handleClick(item, router, curr)}
                                        />
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ul>
                </div>
            </Scrollbar>
            <div class={['flex h-12 items-center gap-1', collapsed.value ? 'justify-center' : 'px-2.5']}>
                <Tooltip
                    visible={tooltipVisible.value}
                    onChange={val => tooltipVisible.value = val}
                    effect='dark'
                    offset={collapsed.value ? 32 : undefined}
                    content={t(msg => msg.button[collapsed.value ? 'expand' : 'collapse'])}
                >
                    <div class='flex size-8 cursor-pointer items-center justify-center' role='button' onClick={toggle}>
                        <Icon class='text-lg text-menu-fg rtl:-scale-x-100'>
                            {collapsed.value ? <Expand /> : <Fold />}
                        </Icon>
                    </div>
                </Tooltip>
                <span v-show={!collapsed.value} class='ms-2 cursor-pointer text-xs text-fg-weak'>
                    v{getVersion()}
                </span>
            </div>
        </div>
    )
})

export default _default