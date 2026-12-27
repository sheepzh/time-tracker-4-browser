import { CircleCloseFilled, InfoFilled, SuccessFilled, WalletFilled } from '@element-plus/icons-vue'
import { appendToBody } from '@util/document'
import { defineComponent, h, onBeforeUnmount, onMounted, render, shallowRef, TransitionGroup, type Component, type FunctionalComponent } from 'vue'
import { Icon } from './Icon'
import type { Variant } from './utils/common'

type Type = Exclude<Variant, 'primary' | 'danger'> | 'error'

const TYPE_ICONS: Record<Type, Component> = {
    success: SuccessFilled,
    info: InfoFilled,
    warning: WalletFilled,
    error: CircleCloseFilled,
}

type ItemProps = {
    message: string
    type: Type
    onRemove?: NoArgCallback
}

type Instance = Pick<ItemProps, 'message' | 'type'> & {
    id: number
}

const MessageItem = defineComponent<ItemProps>(props => {
    let timer: ReturnType<typeof setTimeout> | undefined
    let stopped = false

    const clear = () => {
        timer !== undefined && clearTimeout(timer)
        timer = undefined
    }
    const remove = () => {
        if (stopped) return
        clear()
        props.onRemove?.()
    }

    onMounted(() => timer = setTimeout(remove, 3000))
    onBeforeUnmount(clear)

    return () => (
        <div
            class={[
                'ui-message pointer-events-auto flex items-center box-border w-max max-w[calc(100vw-32px)]',
                'gap-2 px-4 py-3 border border-solid rounded text-sm leading-none',
                props.type === 'success' && 'bg-success-bg border-success-border text-success',
                props.type === 'error' && 'bg-danger-bg border-danger-border text-danger',
                props.type === 'info' && 'bg-info-bg border-info-border text-info',
                props.type === 'warning' && 'bg-warning-bg border-warning-border text-warning',
            ]}
        >
            <Icon class='shrink-0 text-base'>{h(TYPE_ICONS[props.type])}</Icon>
            <span class='ui-message-content wrap-break-word leading-none'>
                {props.message}
            </span>
        </div>
    )
}, { props: ['message', 'type', 'onRemove'] })

const INSTANCES = shallowRef<Instance[]>([])
let seed = 0
let hostMounted = false

const close = (instance: Instance) => {
    const list = INSTANCES.value
    if (!list.includes(instance)) return
    INSTANCES.value = list.filter(item => item !== instance)
}

const MessageHost: FunctionalComponent<{}> = () => (
    <TransitionGroup
        enterActiveClass='transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.25,0.1,0.25,0.1)]'
        enterFromClass='opacity-0 -translate-y-3'
        leaveActiveClass='transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.25,0.1,0.25,0.1)]'
        leaveToClass='opacity-0 -translate-y-3'
        moveClass='transition-transform duration-300 ease-[cubic-bezier(0.25,0.1,0.25,0.1)]'
    >
        {INSTANCES.value.map(inst => (
            <MessageItem
                key={inst.id}
                type={inst.type}
                message={inst.message}
                onRemove={() => close(inst)}
            />
        ))}
    </TransitionGroup>
)

const ensureHost = () => {
    if (hostMounted || typeof document === 'undefined') return
    hostMounted = true
    const container = document.createElement('div')
    container.className = 'ui-message-container pointer-events-none fixed inset-x-0 top-4 z-5000 flex flex-col items-center gap-4'
    appendToBody(container)
    render(<MessageHost />, container)
}

const show = (message: string, type: Type) => {
    ensureHost()
    INSTANCES.value = [...INSTANCES.value, { id: ++seed, message, type }]
}

export const Message: Record<Type, (msg: string) => void> = {
    success: msg => show(msg, 'success'),
    info: msg => show(msg, 'info'),
    warning: msg => show(msg, 'warning'),
    error: msg => show(msg, 'error'),
}