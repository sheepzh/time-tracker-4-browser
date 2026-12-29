import { CircleCloseFilled, InfoFilled, SuccessFilled, WarningFilled } from '@element-plus/icons-vue'
import { useHotKey } from '@hooks'
import { t as t_ } from '@i18n'
import buttonMessages from '@i18n/message/common/button'
import { appendToBody } from '@util/document'
import { defineComponent, h, nextTick, onMounted, ref, render, type Component, type VNodeChild } from 'vue'
import { Button, type ButtonProps } from './Button'
import { Icon } from './Icon'
import { Input, type InputInstance, type InputProps } from './Input'
import type { Variant } from './utils/common'

type MessageBoxAction = 'confirm' | 'cancel'

type MessageBoxData = MessageBoxAction | { value: string; action: MessageBoxAction }
type ButtonOptions = ButtonProps & { text?: string | (() => string) }

type MessageBoxOptions = {
    title?: string
    message: VNodeChild | (() => VNodeChild)
    type?: Variant
    icon?: Component
    hideCancel?: boolean
    inputProps?: InputProps
    confirm?: ButtonOptions
    cancel?: ButtonOptions | false
    modalDisabled?: boolean
    escDisabled?: boolean
    beforeClose?: (action: MessageBoxAction, inputValue: string) => Promise<boolean | void>
}

type ConfirmOptions = Omit<MessageBoxOptions, 'message'>

type PanelProps = MessageBoxOptions & {
    onDone: (action: MessageBoxAction, value: string) => void
}

const TYPE_ICONS: Record<Variant, Component> = {
    primary: InfoFilled,
    success: SuccessFilled,
    info: InfoFilled,
    warning: WarningFilled,
    danger: CircleCloseFilled,
}

const Panel = defineComponent<PanelProps>(props => {
    const input = ref('')
    const inputRef = ref<InputInstance>()

    const trigger = async (action: MessageBoxAction) => {
        const inputVal = input.value
        const stop = await props.beforeClose?.(action, inputVal)
        !stop && props.onDone(action, input.value)
    }

    useHotKey('Escape', () => !props.escDisabled && trigger('cancel'))

    onMounted(() => nextTick(() => inputRef.value?.focus()))

    const handleMaskClick = ({ target, currentTarget }: MouseEvent) =>
        !props.modalDisabled && target === currentTarget && trigger('cancel')

    return () => (
        <div
            class='ui-message-box-overlay fixed inset-0 z-3000 flex items-center justify-center bg-black/50 [html[data-theme=dark]_&]:bg-black/80'
            onClick={handleMaskClick}
        >
            <div class='ui-message-box box-border w-105 max-w-[calc(100vw-32px)] p-4 bg-surface text-fg rounded shadow-card'>
                {props.title && (
                    <div class='flex items-center justify-between gap-2 pb-4'>
                        <span class='text-fg-strong text-lg leading-6'>{props.title}</span>
                    </div>
                )}
                <div class='flex items-start gap-2 text-sm'>
                    {props.type && (
                        <Icon class={[
                            'shrink-0 text-base',
                            props.type === 'info' && 'text-info',
                            props.type === 'success' && 'text-success',
                            props.type === 'warning' && 'text-warning',
                            props.type === 'danger' && 'text-danger',
                            props.type === 'primary' && 'text-primary',
                        ]}>
                            {h(props.icon ?? TYPE_ICONS[props.type])}
                        </Icon>
                    )}
                    <div class='flex-1 min-w-0 wrap-break-word'>
                        {typeof props.message === 'function' ? props.message() : props.message}
                    </div>
                </div>
                {props.inputProps && (
                    <Input
                        ref={inputRef}
                        {...props.inputProps}
                        class={['mt-3 w-full', props.inputProps.class]}
                        modelValue={input.value}
                        onChange={val => input.value = val}
                        onKeydown={ev => ev.key === 'Enter' && trigger('confirm')}
                    />
                )}
                <div class='flex justify-end gap-3 pt-4'>
                    {props.cancel !== false && (
                        <Button {...props.cancel} onClick={() => trigger('cancel')}>
                            {props.cancel?.text ?? t_(buttonMessages, { key: msg => msg.cancel })}
                        </Button>
                    )}
                    <Button type='primary' {...props.confirm} onClick={() => trigger('confirm')}>
                        {typeof props.confirm?.text === 'function'
                            ? props.confirm.text()
                            : props.confirm?.text ?? t_(buttonMessages, { key: msg => msg.okay })}
                    </Button>
                </div>
            </div>
        </div>
    )
}, {
    props: [
        'title', 'message', 'type', 'icon', 'inputProps', 'confirm', 'cancel', 'modalDisabled',
        'escDisabled', 'beforeClose', 'onDone',
    ],
})

const show = (options: MessageBoxOptions): Promise<MessageBoxData> => {
    const container = document.createElement('div')
    appendToBody(container)
    return new Promise<MessageBoxData>((resolve, reject) => {
        const onDone = (action: MessageBoxAction, value: string) => {
            render(null, container)
            container.remove()
            if (action === 'confirm') resolve(options.inputProps ? { value, action } : action)
            else reject(action)
        }
        render(h(Panel, { ...options, onDone }), container)
    })
}

const confirm = (
    message: VNodeChild,
    titleOrOptions?: string | ConfirmOptions,
): Promise<MessageBoxData> => {
    const options = typeof titleOrOptions === 'string'
        ? { title: titleOrOptions, message }
        : { ...titleOrOptions, message }
    return show(options)
}

export const MessageBox = { confirm, show }
