import { Close } from '@element-plus/icons-vue'
import { useHotKey, useSwitch } from '@hooks'
import { defineComponent, nextTick, ref, Teleport, Transition, watch } from 'vue'
import { Button } from './Button'
import type { AttrProps } from './utils/common'

type DialogProps = AttrProps & {
    onOpened?: NoArgCallback
    title?: string
    width?: number | string
    top?: number | string
    fullscreen?: boolean
    modalDisabled?: boolean
}

export type DialogInstance = {
    open: NoArgCallback
    close: NoArgCallback
}

const toCssSize = (value?: number | string) => {
    if (value === undefined) return undefined
    return typeof value === 'number' ? `${value}px` : value
}

export const Dialog = defineComponent<DialogProps>((props, { attrs, slots, expose }) => {
    const [visible, open, close] = useSwitch(false)
    const rendered = ref(visible.value)
    expose({ open, close } satisfies DialogInstance)

    watch(visible, val => {
        if (!val) return
        rendered.value = true
        nextTick(() => props.onOpened?.())
    }, { immediate: true })

    const handleMaskClick = ({ target, currentTarget }: MouseEvent) =>
        !props.modalDisabled && target === currentTarget && close()

    useHotKey('Escape', close)

    const handleAfterLeave = () => rendered.value = false

    return () => rendered.value && (
        <Teleport to='body'>
            <Transition
                appear
                onAfterLeave={handleAfterLeave}
                enterActiveClass='transition-opacity duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)]'
                enterFromClass='opacity-0'
                leaveActiveClass='transition-opacity duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)]'
                leaveToClass='opacity-0'
            >
                <div
                    v-show={visible.value}
                    class='ui-dialog-overlay fixed inset-0 z-3000 overflow-auto bg-black/50 [html[data-theme=dark]_&]:bg-black/80'
                    onClick={handleMaskClick}
                >
                    <Transition
                        appear
                        enterActiveClass='transition-transform duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)]'
                        enterFromClass='-translate-y-5'
                        leaveActiveClass='transition-transform duration-300 ease-[cubic-bezier(0.25,0.1,0.25,1)]'
                        leaveToClass='-translate-y-5'
                    >
                        <div
                            v-show={visible.value}
                            {...attrs}
                            role='dialog'
                            class={[
                                'ui-dialog-panel relative box-border p-4 bg-surface text-fg rounded shadow-card overflow-auto wrap-break-word',
                                props.fullscreen ? 'w-full h-full m-0 rounded-none' : 'w-1/2 mx-auto mt-[15vh] mb-12.5',
                            ]}
                            style={{
                                width: props.fullscreen ? undefined : toCssSize(props.width),
                                marginTop: props.fullscreen ? undefined : toCssSize(props.top),
                            }}
                        >
                            {(props.title) && (
                                <div class='pe-6 pb-4'>
                                    <span class='text-fg-strong text-lg leading-6'>
                                        {props.title}
                                    </span>
                                    <Button
                                        class='absolute top-0 inset-e-0'
                                        icon={Close} size='small' effect='link'
                                        onClick={close}
                                    />
                                </div>
                            )}
                            <div class='ui-dialog-body text-sm text-fg'>
                                {slots.default?.()}
                            </div>
                            {slots.footer && (
                                <div class='ui-dialog-footer pt-4 text-end'>
                                    {slots.footer()}
                                </div>
                            )}
                        </div>
                    </Transition>
                </div>
            </Transition>
        </Teleport>
    )
}, {
    inheritAttrs: false,
    props: ['onOpened', 'title', 'width', 'top', 'fullscreen', 'modelDisabled'],
})

