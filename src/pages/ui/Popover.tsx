import { useShadow } from '@hooks'
import { defineComponent, Teleport, toRef, watch, type ClassValue } from 'vue'
import type { AttrProps } from './utils/common'
import { useFloatingPos, type FloatingPlacement } from './utils/floating'

type PopoverPlacement = 'top' | 'bottom' | 'bottom-start' | 'bottom-end'

type PopoverProps = AttrProps & {
    visible?: boolean
    onChange?: ArgCallback<boolean>
    placement?: PopoverPlacement
    offset?: number
    trigger?: 'click' | 'manual'
    bare?: boolean
    panelClass?: ClassValue
}

const PLACEMENT_MAP: Record<PopoverPlacement, FloatingPlacement> = {
    bottom: { side: 'bottom' },
    top: { side: 'top' },
    'bottom-start': { side: 'bottom', align: 'start' },
    'bottom-end': { side: 'bottom', align: 'end' },
}

export const Popover = defineComponent<PopoverProps>((props, { slots, attrs }) => {
    const trigger = toRef(props, 'trigger', 'click')
    const bottom = toRef(props, 'placement', 'bottom')
    const offset = toRef(props, 'offset', 10)
    const [visible, setVisible] = useShadow(() => props.visible ?? false)
    watch(visible, val => props.onChange?.(val))

    const { position, triggerRef, panelRef, triggerWidth } = useFloatingPos({
        visible,
        placement: () => PLACEMENT_MAP[bottom.value],
        offset: () => offset.value,
        onClose: () => setVisible(false),
        closeOnOutsideClick: true,
    })

    const handleClick = () => trigger.value === 'click' && setVisible(!visible.value)

    return () => (
        <div {...attrs} ref={triggerRef} class='ui-popover inline-flex items-center' onClick={handleClick}>
            {slots.reference?.()}
            {visible.value && (
                <Teleport to='body'>
                    <div
                        ref={panelRef}
                        class={[
                            'ui-popover-panel fixed z-3000 box-border',
                            !props.bare && [
                                'p-3 min-w-37.5 rounded border border-solid border-line-lighter bg-surface-overlay shadow-card',
                                'text-fg text-sm leading-[1.4] wrap-break-word',
                            ],
                            props.panelClass,
                        ]}
                        style={{
                            top: `${position.value.top}px`,
                            left: `${position.value.left}px`,
                            minWidth: triggerWidth.value ? `${triggerWidth.value}px` : undefined,
                        }}
                    >
                        {slots.default?.()}
                    </div>
                </Teleport>
            )}
        </div>
    )
}, { props: ['visible', 'onChange', 'placement', 'offset', 'trigger', 'bare', 'panelClass'] })