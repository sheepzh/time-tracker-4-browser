import { useShadow } from '@hooks'
import {
    cloneVNode, Comment, defineComponent, Fragment, isRef, nextTick, Teleport, Text, toRef,
    watch,
    type ClassValue, type ComponentPublicInstance, type Events, type VNode, type VNodeRef
} from 'vue'
import type { AttrProps } from './utils/common'
import { useFloatingPos } from './utils/floating'

type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right'
type TooltipEffect = 'dark' | 'light'
type TooltipTrigger = 'hover' | 'click'

type TooltipProps = AttrProps & {
    content?: string
    visible?: boolean
    onChange?: ArgCallback<boolean>
    placement?: TooltipPlacement
    effect?: TooltipEffect
    trigger?: TooltipTrigger
    offset?: number
    disabled?: boolean
    panelClass?: ClassValue
}

type TriggerListeners = {
    [K in keyof Pick<Events, 'onClick' | 'onMouseenter' | 'onMouseleave'>]?: ArgCallback<Events[K]>
}

export const Tooltip = defineComponent<TooltipProps>((props, { slots, attrs }) => {
    const trigger = toRef(props, 'trigger', 'hover')
    const effect = toRef(props, 'effect', 'light')
    const offset = toRef(props, 'offset', 10)
    const placement = toRef(props, 'placement', 'top')
    const [inner, setInner] = useShadow(() => props.visible ?? false)
    watch(inner, val => props.onChange?.(val))
    const setVisible = (next: boolean) => !props.disabled && setInner(next)

    const { position, triggerRef, panelRef, calcPosition, side, arrowOffset } = useFloatingPos({
        visible: () => !props.disabled && inner.value,
        onClose: () => setVisible(false),
        placement: () => ({ side: placement.value, align: 'center' }),
        offset: () => offset.value,
        closeOnOutsideClick: () => trigger.value === 'click',
    })

    const setTrigger = (el: Element | ComponentPublicInstance | null) => {
        const dom = el instanceof Element ? el : el?.$el
        if (!(dom instanceof HTMLElement) || dom === triggerRef.value) return
        triggerRef.value = dom
        inner.value && nextTick(calcPosition)
    }

    const onMouseenter = (ev: MouseEvent) => {
        if (ev.currentTarget instanceof HTMLElement) triggerRef.value = ev.currentTarget
        trigger.value === 'hover' && setVisible(true)
    }
    const onMouseleave = () => trigger.value === 'hover' && setVisible(false)
    const onClick = (ev: MouseEvent) => {
        if (ev.currentTarget instanceof HTMLElement) triggerRef.value = ev.currentTarget
        setVisible(!inner.value)
    }
    const mergeRef = (child: VNode): VNodeRef => (el, refs) => {
        setTrigger(el)
        const original = child.ref ?? child.props?.ref
        if (typeof original === 'function') original(el, refs)
        else if (isRef(original)) original.value = el
    }

    const renderTrigger = () => {
        const children = slots.default?.().filter(child => child.type !== Comment) ?? []
        if (!children.length) return null
        const listeners: TriggerListeners = trigger.value === 'click'
            ? { onClick }
            : { onMouseenter, onMouseleave }
        const [child] = children
        if (children.length === 1 && child && child.type !== Fragment && child.type !== Text) {
            return cloneVNode(child, { ...attrs, ...listeners, ref: mergeRef(child) })
        }
        return (
            <span ref={setTrigger} {...attrs} {...listeners} class='inline-flex items-center'>
                {children}
            </span>
        )
    }

    return () => <>
        {renderTrigger()}
        {!props.disabled && inner.value && (
            <Teleport to='body'>
                <div
                    ref={panelRef}
                    class={[
                        'ui-tooltip-panel fixed z-3000 box-border w-max max-w-[calc(100vw-16px)] min-w-2.5 rounded px-2.75 py-1.25',
                        'wrap-break-word text-xs leading-5 border border-solid',
                        effect.value === 'light' && 'bg-surface-overlay border-line-light text-fg shadow-card',
                        effect.value === 'dark' && 'bg-fg-strong border-fg-strong text-surface',
                        props.panelClass,
                    ]}
                    style={{ top: `${position.value.top}px`, left: `${position.value.left}px` }}
                >
                    <span
                        class={[
                            'ui-tooltip-arrow absolute -z-1 size-2.5 rotate-45 border border-solid',
                            effect.value === 'light' && 'bg-surface-overlay border-line-light',
                            effect.value === 'dark' && 'bg-fg-strong border-fg-strong',
                            side.value === 'top' && '-bottom-1.25 -translate-x-1/2 border-t-transparent! border-l-transparent!',
                            side.value === 'bottom' && '-top-1.25 -translate-x-1/2 border-b-transparent! border-r-transparent!',
                            side.value === 'left' && '-right-1.25 -translate-y-1/2 border-b-transparent! border-l-transparent!',
                            side.value === 'right' && '-left-1.25 -translate-y-1/2 border-t-transparent! border-r-transparent!',
                        ]}
                        style={side.value === 'top' || side.value === 'bottom'
                            ? { left: `${arrowOffset.value}px` }
                            : { top: `${arrowOffset.value}px` }
                        }
                    />
                    {slots.content?.() ?? props.content}
                </div>
            </Teleport>
        )}
    </>
}, {
    inheritAttrs: false,
    props: ['content', 'visible', 'onChange', 'placement', 'effect', 'trigger', 'offset', 'disabled', 'panelClass'],
})