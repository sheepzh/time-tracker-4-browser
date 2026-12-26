import { useHotKey, useMounted } from '@hooks'
import { isRtl } from '@util/document'
import { clamp } from '@util/number'
import { nextTick, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'

type Side = 'top' | 'bottom' | 'left' | 'right'
type Align = 'center' | 'start' | 'end'
export type FloatingPlacement = {
    side: Side
    align?: Align
}

type Options = {
    visible: MaybeRefOrGetter<boolean>
    onClose: NoArgCallback
    placement: MaybeRefOrGetter<FloatingPlacement>
    offset: MaybeRefOrGetter<number | undefined>
    closeOnOutsideClick?: MaybeRefOrGetter<boolean>
}

const VIEWPORT_GAP = 8
const DEFAULT_OFFSET = 12
const ARROW_GAP = 10

type Instance = {
    panel: MaybeRefOrGetter<HTMLElement | undefined>
    parent?: Instance
}

const ACTIVE_INSTANCES = new Set<Instance>()

const isInDescendant = (instance: Instance, target: Node): boolean =>
    [...ACTIVE_INSTANCES].some(candidate => {
        if (candidate === instance || !toValue(candidate.panel)?.contains(target)) return false
        let ancestor = candidate.parent
        while (ancestor && ancestor !== instance) ancestor = ancestor.parent
        return ancestor === instance
    })

export const useFloatingPos = ({ visible, onClose, placement, offset, closeOnOutsideClick }: Options) => {
    const triggerRef = ref<HTMLElement>()
    const panelRef = ref<HTMLElement>()
    const instance: Instance = { panel: panelRef }

    const position = ref({ top: 0, left: 0 })
    const side = ref(toValue(placement).side)
    const triggerWidth = ref(0)
    const arrowOffset = ref(0)

    const calcPosition = () => {
        const trigger = triggerRef.value
        if (!trigger) return
        const rect = trigger.getBoundingClientRect()
        triggerWidth.value = rect.width
        const panel = panelRef.value
        const size = {
            width: panel?.offsetWidth ?? 0,
            height: panel?.offsetHeight ?? 0
        }
        const offsetVal = toValue(offset) ?? DEFAULT_OFFSET
        const { side: prefSide, align = 'center' } = toValue(placement)
        const vw = window.innerWidth
        const vh = window.innerHeight

        let finalSide = prefSide
        if (prefSide === 'top' || prefSide === 'bottom') {
            const above = rect.top - offsetVal - size.height
            const below = rect.bottom + offsetVal
            const fitsAbove = above >= VIEWPORT_GAP
            const fitsBelow = below + size.height <= vh - VIEWPORT_GAP

            if (prefSide === 'top' && !fitsAbove && fitsBelow) finalSide = 'bottom'
            else if (prefSide === 'bottom' && fitsAbove && !fitsBelow) finalSide = 'top'
            const top = finalSide === 'top' ? above : below

            const left = align === 'center'
                ? rect.left + (rect.width - size.width) / 2
                : align === 'start' !== isRtl() ? rect.left : rect.right - size.width
            position.value = {
                top: clamp(top, VIEWPORT_GAP, vh - size.height - VIEWPORT_GAP),
                left: clamp(left, VIEWPORT_GAP, vw - size.width - VIEWPORT_GAP),
            }
        } else {
            const left = rect.left - offsetVal - size.width
            const right = rect.right + offsetVal
            const fitsLeft = left >= VIEWPORT_GAP
            const fitsRight = right + size.width <= vw - VIEWPORT_GAP
            if (prefSide === 'left' && !fitsLeft && fitsRight) finalSide = 'right'
            else if (prefSide === 'right' && fitsLeft && !fitsRight) finalSide = 'left'
            position.value = {
                top: clamp(rect.top + (rect.height - size.height) / 2, VIEWPORT_GAP, vh - size.height - VIEWPORT_GAP),
                left: clamp(finalSide === 'left' ? left : right, VIEWPORT_GAP, vw - size.width - VIEWPORT_GAP),
            }
        }
        side.value = finalSide
        const { top, left } = position.value
        arrowOffset.value = finalSide === 'top' || finalSide === 'bottom'
            ? clamp(rect.left + rect.width / 2 - left, ARROW_GAP, size.width - ARROW_GAP)
            : clamp(rect.top + rect.height / 2 - top, ARROW_GAP, size.height - ARROW_GAP)
    }

    const handleViewportChange = () => toValue(visible) && calcPosition()
    const handleScroll = (ev: Event) => {
        if (!toValue(visible)) return
        if (ev.target instanceof Node && panelRef.value?.contains(ev.target)) return
        calcPosition()
    }
    const handleMouseDown = (ev: MouseEvent) => {
        if (!toValue(visible)) return
        if (!toValue(closeOnOutsideClick)) return
        const target = ev.target
        if (!(target instanceof Node)) return
        if (triggerRef.value?.contains(target) || panelRef.value?.contains(target)) return
        if (isInDescendant(instance, target)) return
        onClose()
    }
    useHotKey('Escape', () => toValue(visible) && onClose())

    let controller: AbortController | undefined
    const attach = () => {
        controller?.abort()
        controller = new AbortController()
        const { signal } = controller
        const trigger = triggerRef.value
        trigger && (instance.parent = [...ACTIVE_INSTANCES].find(c => toValue(c.panel)?.contains(trigger)))
        ACTIVE_INSTANCES.add(instance)
        window.addEventListener('resize', handleViewportChange, { signal })
        window.addEventListener('scroll', handleScroll, { capture: true, signal })
        document.addEventListener('mousedown', handleMouseDown, { capture: true, signal })
    }
    const detach = () => {
        controller?.abort()
        controller = undefined
        ACTIVE_INSTANCES.delete(instance)
    }

    watch(() => toValue(visible), val => {
        if (!val) return detach()
        attach()
        calcPosition()
        nextTick(calcPosition)
    }, { flush: 'pre' })

    useMounted(() => {
        if (toValue(visible)) {
            attach()
            nextTick(calcPosition)
        }
        return detach
    })


    return { triggerRef, panelRef, position, side, triggerWidth, arrowOffset, calcPosition }
}