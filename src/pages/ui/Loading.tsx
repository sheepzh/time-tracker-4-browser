import { Loading } from '@element-plus/icons-vue'
import { render, type Directive } from 'vue'
import { Icon } from './Icon'

type LoadingOptions = {
    target?: HTMLElement
    text?: string
}

export const createLoading = (options: LoadingOptions = {}): NoArgCallback => {
    let { target, text } = options
    text && (target ??= document.body)
    if (!target) return () => { }
    let container: HTMLElement | undefined
    const timer = setTimeout(() => {
        if (getComputedStyle(target).position === 'static') target.style.position = 'relative'
        container = document.createElement('div')
        target.appendChild(container)
        render(
            <div class='ui-loading absolute inset-0 z-100 flex flex-col items-center justify-center gap-2 bg-surface/80'>
                <Icon class='animate-rotating text-3xl text-primary'>
                    <Loading />
                </Icon>
                {text && <span class='text-lg text-primary'>{text}</span>}
            </div>,
            container,
        )
    }, 100)

    return () => {
        clearTimeout(timer)
        if (container) {
            render(null, container)
            container.remove()
        }
    }
}

const INSTANCES = new WeakMap<HTMLElement, NoArgCallback>()

const toggle = (el: HTMLElement, value: boolean) => {
    INSTANCES.get(el)?.()
    INSTANCES.delete(el)
    value && INSTANCES.set(el, createLoading({ target: el }))
}

export const LoadingDirective: Directive<HTMLElement, boolean> = {
    mounted: (el, { value }) => toggle(el, !!value),
    updated: (el, { value, oldValue }) => !!value !== !!oldValue && toggle(el, !!value),
    unmounted: el => toggle(el, false),
}