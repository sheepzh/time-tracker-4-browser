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

const flatten = (nodes: VNode[]): VNode[] => nodes.flatMap(node => {
    const { type, children } = node
    if (type === Fragment && Array.isArray(children)) {
        return flatten(children.filter(c => isVNode(c)))
    }
    return type === Comment ? [] : [node]
})

const GAP = 10
const MORE_WIDTH = 32

export type FilterListFixedParam = { close: NoArgCallback }

const FilterListImpl = defineComponent<{ items?: VNode[] }>((props, { slots }) => {
    const container = ref<HTMLElement>()
    const bar = ref<HTMLElement>()
    const size = useElementSize(container)
    const widths: number[] = []
    let plainIndices: number[] = []
    const [visible, _, close] = useSwitch(false)
    const count = computed(() => {
        const hostWidth = size.value.w
        if (hostWidth <= 0) return -1
        Array.from(bar.value?.children ?? []).forEach((e, i) => {
            const listIdx = plainIndices[i]
            if (listIdx === undefined || !(e instanceof HTMLElement)) return
            const style = getComputedStyle(e)
            const margin = Number.parseFloat(style.marginLeft) + Number.parseFloat(style.marginRight)
            // Use the content width to prevent size jitter
            const prevWidth = e.style.width
            e.style.width = 'max-content'
            const width = e.getBoundingClientRect().width
            e.style.width = prevWidth
            widths[listIdx] = width + (isNaN(margin) ? 0 : margin)
        })
        const list = flatten(props.items ?? [])
        const items = list.flatMap((node, i) => {
            const width = widths[i]
            return width === undefined ? [] : [{ node, width }]
        })
        if (!items.length || items.length < list.length) return -1

        let available = hostWidth - MORE_WIDTH
        if (available <= 0) return 0

        let used = 0
        let count = 0
        for (const { width } of items) {
            const next = used + GAP + width
            if (next > available) break
            used = next
            count++
        }
        return count
    })

    const slices = computed(() => {
        const list = flatten(props.items ?? [])
        const counted = count.value
        const raw = list.every((_, i) => widths[i] !== undefined) ? counted : -1
        let plainCount = raw
        if (plainCount < 0) {
            plainIndices = list.map((_, i) => i)
            return { plain: list, overflow: [] }
        }
        const plain: VNode[] = []
        const indices: number[] = []
        const overflow: VNode[] = []
        list.forEach((node, i) => {
            if (i < plainCount) {
                plain.push(node)
                indices.push(i)
            } else {
                overflow.push(node)
            }
        })
        plainIndices = indices
        return { plain, overflow }
    })

    const truncated = computed(() => !!slots.fixed || slices.value.overflow.length > 0)
    watch(truncated, val => !val && close())
    return () => (
        <div ref={container} class='flex w-full min-w-0' style={{ gap: `${GAP}px` }}>
            <div ref={bar} class='flex flex-nowrap min-w-0 overflow-hidden' style={{ gap: `${GAP}px` }}>
                {slices.value.plain.map((n, i) => <div class='flex-none' key={i}>{n}</div>)}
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
    <Card class='flex-1 h-0' bodyClass='h-full box-border' v-slots={slots} />

const ContentContainer: FunctionalComponent<{}> = (_, { slots: { default: children, filter, action, content } }) => (
    <div class='flex flex-col flex-1 w-full min-h-0 box-border gap-3.5'>
        {!!filter && <FilterContainer v-slots={{ filter, action }} />}
        {!!children && <div class='flex flex-col gap-3.5 flex-1 min-h-0 w-full'>{children()}</div>}
        {!children && content && <ContentCard>{content()}</ContentCard>}
    </div>
)

export default ContentContainer