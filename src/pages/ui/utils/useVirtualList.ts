import { computed, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, shallowRef, toValue, triggerRef, watch, type MaybeRefOrGetter } from 'vue'

const VIRTUAL_INDEX_ATTR = 'data-virtual-index'
const DEFAULT_OVERSCAN = 4

const lowerBound = (offsets: number[], value: number): number => {
    let lo = 0
    let hi = offsets.length
    while (lo < hi) {
        const mid = (lo + hi) >> 1
        if ((offsets[mid] ?? 0) < value) lo = mid + 1
        else hi = mid
    }
    return lo
}

const calcVisibleRange = (
    offsets: number[],
    viewport: number,
    scrollTop: number,
    offset = 0,
    overscan = DEFAULT_OVERSCAN,
): [number, number] => {
    const count = Math.max(offsets.length - 1, 0)
    if (count === 0) return [0, 0]
    if (viewport <= 0) return [0, Math.min(count, 12)]
    const totalHeight = offsets[count] ?? 0
    const maxScroll = Math.max(totalHeight - viewport, 0)
    const scroll = Math.min(Math.max(scrollTop, 0), maxScroll)
    const top = Math.max(scroll - offset, 0)
    const bottom = Math.max(scroll + viewport - offset, 0)
    const firstAt = (value: number): number => {
        const index = lowerBound(offsets, value)
        if (index <= 0) return 0
        if (index >= count) return count - 1
        return (offsets[index] ?? 0) > value ? index - 1 : index
    }
    return [
        Math.max(0, firstAt(top) - overscan),
        Math.min(count, firstAt(bottom) + 1 + overscan),
    ]
}

type Options<T> = {
    items: MaybeRefOrGetter<T[]>
    keyOf: (item: T) => string | number
    estimateHeight: (item: T) => number
    viewportHeight: MaybeRefOrGetter<number>
    root: MaybeRefOrGetter<HTMLElement | undefined>
    resetSource: () => unknown
    offset?: MaybeRefOrGetter<number>
}

export const useVirtualList = <T>(options: Options<T>) => {
    const heightMap = shallowRef(new Map<string | number, number>())
    const measuring = ref(false)
    const scrollTop = ref(0)

    const heightOf = (item: T) =>
        heightMap.value.get(options.keyOf(item)) ?? options.estimateHeight(item)

    const offsets = computed<number[]>(() => toValue(options.items).reduce((acc, item) => (
        acc.push((acc.at(-1) ?? 0) + heightOf(item)),
        acc
    ), [0]))
    const totalHeight = computed(() => offsets.value[offsets.value.length - 1] ?? 0)

    let scrollRaf = 0
    const onScroll = () => {
        if (scrollRaf) return
        scrollRaf = requestAnimationFrame(() => {
            scrollRaf = 0
            scrollTop.value = toValue(options.root)?.scrollTop ?? 0
        })
    }
    onBeforeUnmount(() => cancelAnimationFrame(scrollRaf))

    const visibleRange = computed<[number, number]>(() => calcVisibleRange(
        offsets.value,
        toValue(options.viewportHeight),
        scrollTop.value,
        toValue(options.offset)
    ))

    const visibleItems = computed(() => {
        const [from, to] = visibleRange.value
        return toValue(options.items).slice(from, to).map((item, i) => ({
            item,
            index: from + i,
            key: options.keyOf(item),
        }))
    })

    const measure = async () => {
        if (measuring.value) return
        const root = toValue(options.root)
        if (!root) return
        measuring.value = true
        try {
            await nextTick()
            if (toValue(options.root) !== root) return
            const items = toValue(options.items)
            for (const node of root.querySelectorAll<HTMLElement>(`[${VIRTUAL_INDEX_ATTR}]`)) {
                const item = items[Number(node.getAttribute(VIRTUAL_INDEX_ATTR))]
                const measured = node.getBoundingClientRect().height
                if (item === undefined || measured <= 0) continue
                if (Math.abs(measured - heightOf(item)) <= 0.5) continue
                heightMap.value.set(options.keyOf(item), measured)
                triggerRef(heightMap)
            }
        } finally {
            measuring.value = false
        }
    }

    watch(options.resetSource, () => (heightMap.value = new Map()))
    watch(visibleRange, measure)
    onMounted(measure)
    onUpdated(measure)

    return { offsets, totalHeight, scrollTop, visibleItems, onScroll }
}