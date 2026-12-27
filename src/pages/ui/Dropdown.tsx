import { useSwitch } from '@hooks'
import { defineComponent, h, inject, onBeforeUnmount, provide, Teleport, toRef, type Component, type InjectionKey } from 'vue'
import { Divider } from './Divider'
import { Icon } from './Icon'
import type { AttrProps } from './utils/common'
import { useFloatingPos } from './utils/floating'

type Trigger = 'click' | 'hover'

type Props = AttrProps & {
    trigger?: Trigger
}

type ItemProps = AttrProps & {
    onClick?: NoArgCallback
    divided?: boolean
    icon?: Component
    disabled?: boolean
}

const DROPDOWN_CLOSE: InjectionKey<NoArgCallback> = Symbol('ui-dropdown-close')

const DELAY = 150

export const Dropdown = defineComponent<Props>((props, { attrs, slots }) => {
    const trigger = toRef(props, 'trigger', 'hover')
    const [visible, _, close, toggle] = useSwitch(false)

    let timer: ReturnType<typeof setTimeout> | undefined
    const clearTimer = () => {
        timer !== undefined && clearTimeout(timer)
        timer = undefined
    }
    const schedule = (next: boolean) => {
        clearTimer()
        timer = setTimeout(() => visible.value = next, DELAY)
    }
    onBeforeUnmount(clearTimer)

    const { triggerRef, panelRef, position, triggerWidth } = useFloatingPos({
        visible,
        placement: { side: 'bottom' },
        offset: undefined,
        onClose: close,
        closeOnOutsideClick: () => trigger.value === 'click',
    })

    provide(DROPDOWN_CLOSE, close)

    return () => (
        <div
            {...attrs}
            ref={triggerRef}
            class='ui-dropdown inline-flex items-center'
            onClick={() => trigger.value === 'click' && toggle()}
            onMouseenter={() => trigger.value === 'hover' && schedule(true)}
            onMouseleave={() => trigger.value === 'hover' && schedule(false)}
        >
            {slots.reference?.()}
            {visible.value && (
                <Teleport to='body'>
                    <div
                        ref={panelRef}
                        class='ui-dropdown-panel fixed z-3000 box-border p-1.5 rounded border border-solid border-line-lighter bg-surface-overlay shadow-card text-fg text-sm leading-[1.4]'
                        style={{
                            top: `${position.value.top}px`,
                            left: `${position.value.left}px`,
                            minWidth: triggerWidth.value ? `${triggerWidth.value}px` : undefined,
                        }}
                        onMouseenter={clearTimer}
                        onMouseleave={() => trigger.value === 'hover' && schedule(false)}
                    >
                        {slots.default?.()}
                    </div>
                </Teleport>
            )}
        </div>
    )
}, { props: ['trigger'] })

export const DropdownItem = defineComponent<ItemProps>((props, { attrs, slots }) => {
    const close = inject(DROPDOWN_CLOSE)
    const handleClick = () => {
        if (props.disabled) return
        props.onClick?.()
        close?.()
    }
    return () => <>
        {props.divided && <Divider class='my-1!' />}
        <div
            {...attrs}
            class={[
                'ui-dropdown-item flex items-center box-border gap-1.5 min-h-8 px-2 py-1.5 rounded-md text-sm whitespace-nowrap',
                props.disabled ? 'text-fg-disabled cursor-not-allowed' : 'text-fg cursor-pointer hover:bg-fill-light',
            ]}
            onClick={handleClick}
        >
            {props.icon && <Icon class='flex-none'>{h(props.icon)}</Icon>}
            {slots.default?.()}
        </div>
    </>
}, { props: ['onClick', 'divided', 'icon', 'disabled'] })