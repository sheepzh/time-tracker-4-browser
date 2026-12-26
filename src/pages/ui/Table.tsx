import { useElementSize } from '@hooks'
import { sum } from '@util/array'
import { stopPropagationAfter } from '@util/document'
import { computed, defineComponent, ref, shallowRef, toRaw, toRef, toValue, watch, watchPostEffect, type ComponentPublicInstance, type MaybeRefOrGetter, type VNode, type VNodeChild } from 'vue'
import { Checkbox } from './Checkbox'
import { Divider } from './Divider'
import { Scrollbar } from './Scrollbar'
import { Typo } from './Typo'
import type { AttrProps } from './utils/common'
import { t, tN } from './utils/i18n'
import { useVirtualList } from './utils/useVirtualList'

export type TableOrder = 'ASC' | 'DESC'

export type TableSort<K extends string = string> = {
    prop: K
    order: TableOrder
}

export type TableColumn<T extends Record<string, any> = Record<string, any>, K extends string = string> = {
    label: string | (() => VNode)
    width?: number | 'auto'
    minWidth?: number
    fixed?: 'left' | 'right',
    prop?: string
    sort?: Extract<keyof T, string> | K | ((a: T, b: T) => number)
    render?: (row: T, idx: number) => VNodeChild
}

export type ColumnOption<T extends Record<string, any> = Record<string, any>, K extends string = string> =
    | TableColumn<T, K>
    | false | undefined | null
    | ColumnOption<T, K>[]

type LayoutColumn = {
    id: string
    original: TableColumn
    realWidth: number
    offsetLeft: number
    offsetRight: number
    order: TableOrder | undefined
}

const SELECTION_WIDTH = 48

const flattenColumns = (option: ColumnOption): TableColumn[] => {
    if (!option) return []
    return Array.isArray(option) ? option.flatMap(flattenColumns) : [option]
}

const stickyStyle = (fixed: TableColumn['fixed'], offsetLeft: number, offsetRight: number) => {
    if (fixed === 'left') return { left: `${offsetLeft}px` }
    if (fixed === 'right') return { right: `${offsetRight}px` }
    return {}
}

const sortKeyOf = ({ prop, sort }: TableColumn) => prop ?? (typeof sort === 'string' ? sort : undefined)

const fixedRankOf = ({ fixed }: TableColumn) => fixed === 'left' ? -1 : fixed === 'right' ? 1 : 0

const buildLayout = (
    columns: ColumnOption | undefined,
    viewWidth: number,
    sort: TableSort | undefined,
    selection: boolean,
    measured: Record<string, number>,
) => {
    const cols: LayoutColumn[] = flattenColumns(columns)
        .toSorted((a, b) => fixedRankOf(a) - fixedRankOf(b))
        .map((col, idx) => ({
            id: `${idx}`,
            original: col,
            realWidth: col.width === 'auto'
                ? Math.max(col.minWidth ?? 80, measured[idx] ?? 0)
                : col.width ?? col.minWidth ?? 80,
            offsetLeft: 0,
            offsetRight: 0,
            order: sort && sortKeyOf(col) === sort.prop ? sort.order : undefined,
        }))
    const selectionWidth = selection ? SELECTION_WIDTH : 0
    const flex = cols.filter(c => c.original.width === undefined)
    const extra = viewWidth - selectionWidth - sum(cols.map(c => c.realWidth))
    if (flex.length && extra > 0) {
        const total = sum(flex.map(c => c.realWidth))
        const rest = flex.reduce((acc, col) => {
            const share = total > 0 ? Math.floor(col.realWidth * extra / total) : 0
            col.realWidth += share
            return acc - share
        }, extra)
        flex[0] && (flex[0].realWidth += rest)
    }

    const fixedLeftWidth = cols.filter(c => c.original.fixed === 'left')
        .reduce((offset, col) => (col.offsetLeft = offset) + col.realWidth, selectionWidth)
    const fixedRightWidth = cols.filter(c => c.original.fixed === 'right').reverse()
        .reduce((offset, col) => (col.offsetRight = offset) + col.realWidth, 0)
    const width = selectionWidth + sum(cols.map(c => c.realWidth))
    return { cols, width, fixedLeftWidth, fixedRightWidth }
}

type LayoutOptions = {
    columns: MaybeRefOrGetter<ColumnOption>
    data: MaybeRefOrGetter<any[]>
    sort: MaybeRefOrGetter<TableSort | undefined>
    selection: MaybeRefOrGetter<boolean>
}

const useLayout = ({ columns, data, sort, selection }: LayoutOptions) => {
    const scrollRef = ref<HTMLElement>()
    const scrollSize = useElementSize(scrollRef)

    const autoWidths = shallowRef<Record<string, number>>({})
    const layout = computed(() => buildLayout(
        toValue(columns), scrollSize.value.w, toValue(sort), toValue(selection), autoWidths.value,
    ))
    const firstFixedRightId = computed(() => layout.value.cols.find(c => c.original.fixed === 'right')?.id)
    const lastFixedLeftId = computed(() => layout.value.cols.findLast(c => c.original.fixed === 'left')?.id)
    const hbar = computed(() => {
        const view = scrollSize.value.w
        const range = layout.value.width - view
        const { fixedLeftWidth, fixedRightWidth } = layout.value
        const track = view - fixedLeftWidth - fixedRightWidth
        return range > 0 && track > 0
            ? { left: fixedLeftWidth, track, ratio: track / view, content: track * layout.value.width / view }
            : undefined
    })
    const hbarRef = ref<HTMLElement>()
    const syncFromMain = (ev: Event) => {
        const bar = hbar.value
        const el = hbarRef.value
        if (!bar || !el) return
        const next = (ev.currentTarget as HTMLElement).scrollLeft * bar.ratio
        if (Math.abs(el.scrollLeft - next) > 1) el.scrollLeft = next
    }
    const onHbarScroll = (ev: Event) => {
        const bar = hbar.value
        const el = scrollRef.value
        if (!bar || !el) return
        const next = (ev.currentTarget as HTMLElement).scrollLeft / bar.ratio
        if (Math.abs(el.scrollLeft - next) > 1) el.scrollLeft = next
    }
    watch(hbar, bar => {
        if (bar && hbarRef.value && scrollRef.value) hbarRef.value.scrollLeft = scrollRef.value.scrollLeft * bar.ratio
    }, { flush: 'post' })
    watch([data, columns], () => autoWidths.value = {})

    const measureEls = new Map<string, Set<HTMLElement>>()
    const bindMeasure = (id: string) => {
        let current: HTMLElement | null = null
        return (el: Element | ComponentPublicInstance | null) => {
            const set = measureEls.get(id) ?? new Set<HTMLElement>()
            measureEls.set(id, set)
            if (current) set.delete(current)
            current = el instanceof HTMLElement ? el : null
            if (current) set.add(current)
        }
    }
    const measure = () => {
        const targets = layout.value.cols
            .filter(col => col.original.width === 'auto')
            .flatMap(({ id }) => [...(measureEls.get(id) ?? [])]
                .filter(el => !autoWidths.value[id] || el.scrollWidth > el.clientWidth)
                .map(el => ({ id, el, prev: el.style.width }))
            )
        if (!targets.length) return
        for (const { el } of targets) el.style.width = 'max-content'
        const measured = targets.map(({ id, el }) => ({ id, need: el.offsetWidth + 1 }))
        for (const { el, prev } of targets) el.style.width = prev
        const next = { ...autoWidths.value }
        let changed = false
        for (const { id, need } of measured) {
            if (need > (next[id] ?? 0)) {
                next[id] = need
                changed = true
            }
        }
        if (changed) autoWidths.value = next
    }
    watchPostEffect(measure)

    return {
        scrollRef, scrollSize, layout, firstFixedRightId, lastFixedLeftId,
        hbar, hbarRef, bindMeasure, syncFromMain, onHbarScroll,
    }
}

export type TableProps<T extends Record<string, any> = Record<string, any>, K extends string = string> = AttrProps & {
    columns: ColumnOption<any, K>
    data: T[]
    size?: 'small' | 'default'
    selection?: boolean
    defaultSort?: TableSort<K>
    remoteSort?: boolean
    onSortChange?: (sort: TableSort<K> | undefined) => void
    onCurrentChange?(currentRow: T | undefined, oldCurrentRow: T | undefined): void
}

const ROW_HEIGHT: Record<'small' | 'default', number> = {
    small: 32,
    default: 40,
}

const nextSortOrder = (order: TableOrder | null): TableOrder | null =>
    order === 'ASC' ? 'DESC' : order === 'DESC' ? null : 'ASC'

const compareValues = (a: any, b: any): number => {
    if (a === b) return 0
    if (a == null) return b == null ? 0 : -1
    if (b == null) return 1
    if (typeof a === 'string' && typeof b === 'string') return a.localeCompare(b)
    return a < b ? -1 : a > b ? 1 : 0
}

const normCompare = (sort: TableColumn['sort']): ((a: any, b: any) => number) | undefined => {
    if (typeof sort === 'function') return sort
    return sort ? (a, b) => compareValues(a?.[sort], b?.[sort]) : undefined
}

export const Table = defineComponent<TableProps>((props, { attrs, slots }) => {
    const size = toRef(props, 'size', 'default')
    const headerRef = ref<HTMLElement>()
    const headerSize = useElementSize(headerRef)

    const sort = ref(toRaw(props.defaultSort))

    const {
        scrollRef, scrollSize, layout, firstFixedRightId, lastFixedLeftId,
        hbar, hbarRef, bindMeasure, syncFromMain, onHbarScroll,
    } = useLayout({
        columns: () => props.columns,
        data: () => props.data,
        sort,
        selection: () => !!props.selection,
    })

    const sortedData = computed<any[]>(() => {
        const { data, remoteSort } = props
        const current = sort.value
        if (!current || remoteSort) return data
        const col = layout.value.cols.find(c => sortKeyOf(c.original) === current.prop)
        const compare = normCompare(col?.original.sort)
        if (!compare) return data
        return current.order === 'DESC' ? data.toSorted((a, b) => compare(b, a)) : data.toSorted(compare)
    })

    const rowKeys = new WeakMap<object, number>()
    let rowKeySeq = 0
    const getRowKey = (row: object): number => {
        let key = rowKeys.get(row)
        if (key === undefined) {
            key = ++rowKeySeq
            rowKeys.set(row, key)
        }
        return key
    }

    const { offsets, totalHeight, visibleItems, onScroll } = useVirtualList({
        items: sortedData,
        keyOf: getRowKey,
        estimateHeight: () => ROW_HEIGHT[size.value],
        viewportHeight: () => scrollSize.value.h,
        root: scrollRef,
        resetSource: () => props.data,
        offset: () => headerSize.value.h || ROW_HEIGHT[size.value],
    })

    const hasRows = computed(() => sortedData.value.length > 0)

    const currentRow = ref<any | undefined>()
    const selected = shallowRef<Set<any>>(new Set())
    watch(() => props.data, data => {
        const dataSet = new Set(data)
        const next = new Set([...selected.value].filter(row => dataSet.has(row)))
        if (next.size !== selected.value.size) selected.value = next
        const current = currentRow.value
        if (current !== undefined && !dataSet.has(current)) {
            currentRow.value = undefined
            props.onCurrentChange?.(undefined, current)
        }
    })
    const isSelected = (row: any) => selected.value.has(row)
    const selectionState = computed(() => {
        const selectedCnt = selected.value.size
        const totalCnt = sortedData.value.length
        if (!selectedCnt) return 'none'
        return selectedCnt === totalCnt ? 'all' : 'partial'
    })
    const toggleRow = (row: any) => {
        const next = new Set(selected.value)
        if (next.has(row)) next.delete(row)
        else next.add(row)
        selected.value = next
    }
    const toggleAll = () => selected.value = selectionState.value === 'all' ? new Set() : new Set(sortedData.value)
    const getSelections = () => [...selected.value]

    const handleRowClick = (row: any) => {
        if (currentRow.value === row) return
        const old = currentRow.value
        currentRow.value = row
        props.onCurrentChange?.(row, old)
    }

    const changeSort = (column: TableColumn, givenOrder?: TableOrder) => {
        const key = sortKeyOf(column)
        if (key === undefined) return
        const current = sort.value
        const currentOrder = current?.prop === key ? current.order : null
        const order = givenOrder
            ? (currentOrder === givenOrder ? null : givenOrder)
            : nextSortOrder(currentOrder)
        const next = order ? { prop: key, order } : undefined
        sort.value = next
        props.onSortChange?.(next)
    }

    return () => (
        <div
            {...attrs}
            class={[
                'ui-table relative flex flex-col w-full h-full box-border text-fg bg-surface',
                size.value === 'default' && 'text-sm',
                size.value === 'small' && 'text-xs',
                attrs.class,
            ]}
        >
            {selected.value.size > 0 && slots.batch && (
                <div class='flex-none flex items-center box-border mb-1 px-2.5 py-2 bg-transparent'>
                    <Typo class='text-fg-weak'>
                        {tN(msg => msg.nSelected, {
                            n: <Typo class='font-semibold'>{selected.value.size}</Typo>,
                        })}
                    </Typo>
                    <Divider direction='vert' />
                    {slots.batch({ getSelections } satisfies BatchParam<any>)}
                </div>
            )}
            <Scrollbar
                ref={scrollRef}
                direction='both'
                class='relative flex-auto min-h-0 w-full box-border [&::-webkit-scrollbar:horizontal]:hidden'
                onScroll={ev => {
                    syncFromMain(ev)
                    onScroll()
                }}
            >
                <div class='relative' style={{ width: `${layout.value.width}px` }}>
                    <div ref={headerRef} class='sticky top-0 z-3 bg-surface'>
                        <table
                            class='table-fixed border-separate border-spacing-0 box-border'
                            style={{ width: `${layout.value.width}px` }}
                        >
                            <colgroup>
                                {props.selection && <col style={{ width: `${SELECTION_WIDTH}px` }} />}
                                {layout.value.cols.map(({ id, realWidth }) => (
                                    <col key={id} style={{ width: `${realWidth}px` }} />
                                ))}
                            </colgroup>
                            <thead class='font-medium text-fg-weak'>
                                <tr class={[size.value === 'default' && 'h-10', size.value === 'small' && 'h-8']}>
                                    {props.selection && (
                                        <th
                                            class={[
                                                'box-border m-0 text-center align-middle bg-surface border-0 border-b border-solid border-line-lighter overflow-hidden sticky left-0 z-4',
                                                size.value === 'default' && 'py-2',
                                                size.value === 'small' && 'py-1',
                                                lastFixedLeftId.value === undefined && 'border-r',
                                            ]}
                                        >
                                            <div class='box-border px-3 leading-5.75 overflow-hidden flex items-center justify-center gap-0.5'>
                                                <Checkbox
                                                    disabled={sortedData.value.length === 0}
                                                    modelValue={selectionState.value === 'all'}
                                                    indeterminate={selectionState.value === 'partial'}
                                                    onClick={ev => stopPropagationAfter(ev, toggleAll)}
                                                />
                                            </div>
                                        </th>
                                    )}
                                    {layout.value.cols.map(({ id, original, offsetLeft, offsetRight, order }, idx) => (
                                        <th
                                            key={id}
                                            class={[
                                                'box-border m-0 text-center align-middle bg-surface border-0 border-b border-solid border-line-lighter overflow-hidden',
                                                size.value === 'default' && 'py-2',
                                                size.value === 'small' && 'py-1',
                                                idx === layout.value.cols.length - 1 && 'border-r',
                                                original.fixed && 'sticky z-4',
                                                id === firstFixedRightId.value && 'border-l',
                                                id === lastFixedLeftId.value && 'border-r',
                                                sortKeyOf(original) !== undefined && 'cursor-pointer',
                                            ]}
                                            style={stickyStyle(original.fixed, offsetLeft, offsetRight)}
                                            onClick={() => changeSort(original)}
                                        >
                                            <div
                                                ref={bindMeasure(id)}
                                                class='box-border px-3 leading-5.75 overflow-hidden wrap-break-word flex items-center justify-center gap-0.5'
                                            >
                                                {typeof original.label === 'function' ? original.label() : original.label}
                                                {sortKeyOf(original) !== undefined && (
                                                    <button
                                                        type='button'
                                                        class='relative inline-flex flex-none flex-col items-center justify-center w-6 h-3.5 p-0 m-0 border-0 bg-transparent leading-none cursor-pointer overflow-visible'
                                                        onClick={ev => stopPropagationAfter(ev, () => changeSort(original))}
                                                    >
                                                        <i
                                                            class={[
                                                                'absolute left-1.75 size-0 cursor-pointer border-[5px] border-solid -top-1.25 border-t-transparent border-x-transparent',
                                                                order === 'ASC' ? 'border-b-primary' : 'border-b-fg-placeholder',
                                                            ]}
                                                            onClick={ev => stopPropagationAfter(ev, () => changeSort(original, 'ASC'))}
                                                        />
                                                        <i
                                                            class={[
                                                                'absolute left-1.75 size-0 cursor-pointer border-[5px] border-solid -bottom-0.75 border-b-transparent border-x-transparent',
                                                                order === 'DESC' ? 'border-t-primary' : 'border-t-fg-placeholder',
                                                            ]}
                                                            onClick={ev => stopPropagationAfter(ev, () => changeSort(original, 'DESC'))}
                                                        />
                                                    </button>
                                                )}
                                            </div>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                        </table>
                    </div>
                    <div
                        class='relative box-border'
                        style={hasRows.value ? { height: `${totalHeight.value}px` } : undefined}
                    >
                        {hasRows.value ? (
                            visibleItems.value.map(({ item: row, index, key }, rowIdx) => (
                                <div
                                    key={key}
                                    class='group absolute inset-x-0 flex items-stretch box-border'
                                    style={{ top: `${offsets.value[index] ?? 0}px` }}
                                    data-virtual-index={index}
                                    onClick={() => handleRowClick(row)}
                                >
                                    {props.selection && (
                                        <div
                                            class={[
                                                'flex-none box-border wrap-break-word border-0 border-solid border-line-lighter text-center sticky left-0 z-2',
                                                rowIdx < visibleItems.value.length - 1 && 'border-b',
                                                currentRow.value === row || isSelected(row)
                                                    ? 'bg-primary-bg'
                                                    : 'bg-surface group-hover:bg-fill-light',
                                                lastFixedLeftId.value === undefined && 'border-r',
                                                size.value === 'small' ? 'py-1' : 'py-2',
                                            ]}
                                            style={{ width: `${SELECTION_WIDTH}px` }}
                                        >
                                            <div class='box-border px-3 leading-5.75 overflow-hidden wrap-break-word'>
                                                <div class='flex items-center justify-center h-5.75'>
                                                    <Checkbox
                                                        modelValue={isSelected(row)}
                                                        onClick={ev => ev.stopPropagation()}
                                                        onChange={() => toggleRow(row)}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    {layout.value.cols.map(({ id, original, realWidth, offsetLeft, offsetRight }) => (
                                        <div
                                            key={id}
                                            class={[
                                                'flex-none box-border wrap-break-word border-0 border-solid border-line-lighter',
                                                rowIdx < visibleItems.value.length - 1 && 'border-b',
                                                currentRow.value === row || isSelected(row)
                                                    ? 'bg-primary-bg'
                                                    : 'bg-surface group-hover:bg-fill-light',
                                                size.value === 'small' ? 'py-1' : 'py-2',
                                                original.fixed && 'sticky z-2',
                                                id === firstFixedRightId.value && 'border-l',
                                                id === lastFixedLeftId.value && 'border-r',
                                            ]}
                                            style={{ width: `${realWidth}px`, ...stickyStyle(original.fixed, offsetLeft, offsetRight) }}
                                        >
                                            <div
                                                ref={bindMeasure(id)}
                                                class='flex items-center justify-center h-full box-border px-3 leading-5.75 overflow-hidden wrap-break-word'
                                            >
                                                {original.render?.(row, index)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ))
                        ) : (
                            <div class='flex items-center justify-center min-h-15 py-2.5 text-sm text-fg-weak'>
                                {t(msg => msg.noData)}
                            </div>
                        )}
                    </div>
                </div>
            </Scrollbar>
            {hbar.value && (
                <div
                    class='flex-none box-border'
                    style={{ width: `${hbar.value.track}px`, marginInlineStart: `${hbar.value.left}px` }}
                >
                    <Scrollbar
                        ref={hbarRef}
                        direction='horiz'
                        gutter='auto'
                        class='[&::-webkit-scrollbar-thumb]:bg-fg-weak/30! [&::-webkit-scrollbar-thumb:hover]:bg-fg-weak/50! h-2.5'
                        onScroll={onHbarScroll}
                    >
                        <div class='h-px' style={{ width: `${hbar.value.content}px` }} />
                    </Scrollbar>
                </div>
            )}
        </div>
    )
}, {
    props: ['columns', 'data', 'size', 'selection', 'defaultSort', 'remoteSort', 'onSortChange', 'onCurrentChange'],
})

export type BatchParam<T> = { getSelections: () => T[] }
