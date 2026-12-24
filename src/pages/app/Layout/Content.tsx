/**
 * Copyright (c) 2021-present Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { Filter } from '@element-plus/icons-vue'
import { useElementSize, useSwitch } from '@hooks'
import { Button, Card, Divider } from '@pages/ui'
import { Popover } from '@pages/ui/Popover'
import { Comment, computed, defineComponent, Fragment, isVNode, ref, useSlots, watch, type FunctionalComponent, type VNode } from "vue"

const GAP = 10
const MORE_WIDTH = 32

export type FilterListFixedParam = { close: NoArgCallback }

const flatten = (nodes: VNode[]): VNode[] =>
    nodes.flatMap(node => {
        const { type, children } = node
        if (type === Fragment && Array.isArray(children)) {
            return flatten(children.filter(isVNode))
        }
        return type === Comment ? [] : [node]
    })

const measureElement = (el: HTMLElement): number => {
    const style = getComputedStyle(el)
    const margin = (parseFloat(style.marginLeft) || 0) + (parseFloat(style.marginRight) || 0)
    const prev = el.style.width
    el.style.width = 'max-content'
    const width = el.getBoundingClientRect().width
    el.style.width = prev
    return width + margin
}

const fitCount = (widths: number[], available: number): number => {
    let used = 0
    const idx = widths.findIndex(width => {
        used += GAP + width
        return used > available
    })
    return idx === -1 ? widths.length : idx
}

const FilterListImpl = defineComponent<{ items?: VNode[] }>((props, { slots }) => {
    const container = ref<HTMLElement>()
    const bar = ref<HTMLElement>()
    const size = useElementSize(container)
    const hostWidth = computed(() => size.value.w)
    const [visible, , close] = useSwitch(false)

    const list = computed(() => flatten(props.items ?? []))
    const widths = ref<number[]>([])

    const plainCount = computed(() => {
        const items = list.value
        const w = hostWidth.value
        if (w <= 0) return -1
        if (widths.value.length < items.length) return -1
        const available = w - MORE_WIDTH
        if (available <= 0) return 0
        return fitCount(widths.value, available)
    })

    const slices = computed(() => {
        const items = list.value
        const n = plainCount.value
        if (n < 0 || n >= items.length) {
            return { plain: items, overflow: [] }
        }
        return { plain: items.slice(0, n), overflow: items.slice(n) }
    })

    const truncated = computed(() => !!slots.fixed || slices.value.overflow.length > 0)
    watch(truncated, val => !val && close())

    const measure = () => {
        const barEl = bar.value
        if (!barEl) return
        const next = [...widths.value]
        Array.from(barEl.children).forEach((el, i) => {
            if (el instanceof HTMLElement) next[i] = measureElement(el)
        })
        widths.value = next
    }

    watch(() => props.items, () => widths.value = [], { flush: 'pre' })
    watch([hostWidth, () => props.items], measure, { immediate: true, flush: 'post' })

    return () => (
        <div ref={container} class='flex w-full min-w-0' style={{ gap: `${GAP}px` }}>
            <div ref={bar} class='flex flex-nowrap min-w-0 overflow-hidden' style={{ gap: `${GAP}px` }}>
                {slices.value.plain.map((n, i) => <div class='flex-none' key={n.key ?? i}>{n}</div>)}
            </div>
            {truncated.value && (
                <Popover
                    visible={visible.value}
                    onChange={val => visible.value = val}
                    placement='bottom-end'
                    v-slots={{
                        default: () => (
                            <div class='flex flex-col items-start relative' style={{ gap: `${GAP}px` }}>
                                {slices.value.overflow}
                                {slots.fixed && <>
                                    {!!slices.value.overflow.length && <Divider class='my-1' />}
                                    {slots.fixed({ close } satisfies FilterListFixedParam)}
                                </>}
                            </div>
                        ),
                        reference: () => <Button
                            class='p-2!'
                            type={visible.value ? 'primary' : undefined}
                            icon={Filter}
                        />,
                    }}
                />
            )}
        </div>
    )
}, { props: ['items'] })

export const FilterList = defineComponent<{}>(() => {
    const slots = useSlots()
    return () => <FilterListImpl items={slots.default?.()} v-slots={{ fixed: slots.fixed }} />
})

export const FilterContainer: FunctionalComponent = (_, { slots }) => (
    <Card bodyClass='select-none'>
        <div class='flex justify-between w-full gap-2.5'>
            <div class='flex flex-col flex-1 min-w-0'>
                {slots.default?.()}
            </div>
            {slots.action?.()}
        </div>
    </Card>
)

export const ContentCard: FunctionalComponent<{}> = (_, { slots }) =>
    <Card class='flex-1 h-0' bodyClass='flex flex-col w-full flex-1 gap-6 box-border' v-slots={slots} />

export const ContentContainer: FunctionalComponent<{}> = (_, { slots: { default: children, filter, action, content } }) => (
    <div class='flex flex-col flex-1 w-full min-h-0 box-border gap-3.5'>
        {!!filter && <FilterContainer v-slots={{ default: filter, action }} />}
        {!!children && <div class='flex flex-col gap-3.5 flex-1 min-h-0 w-full'>{children()}</div>}
        {!children && content && <ContentCard>{content()}</ContentCard>}
    </div>
)
