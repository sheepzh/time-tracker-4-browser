import { useState } from '@hooks'
import { defineComponent, inject, nextTick, provide, ref, watch, type InjectionKey, type Ref, type ToRefs } from 'vue'
import { Scrollbar } from '../Scrollbar'
import type { AttrProps } from './common'

export type SelectValue = string | number | null

export type SelectOption = {
    value: SelectValue
    label?: string
    disabled?: boolean
}

export type SelectBaseProps = AttrProps & {
    options: SelectOption[] | SelectValue[] | Record<string, string>
    placeholder?: string
    size?: 'small' | 'default'
    clearable?: boolean
    disabled?: boolean
}

export const labelOf = (opt?: SelectOption) => (opt?.label ?? opt?.value)?.toString()


export const normOptions = (value: SelectBaseProps['options']): SelectOption[] => Array.isArray(value)
    ? value.map(opt => typeof opt === 'object' && opt !== null ? opt : { value: opt })
    : Object.entries(value).map(([value, label]) => ({ value, label }))


type MenuOptions = ToRefs<Pick<SelectBaseProps, 'disabled'>> & {
    options: Ref<SelectOption[]>
    isSelected: (val: SelectValue) => boolean
    onPick: ArgCallback<SelectOption>
}

type MenuContext = Pick<MenuOptions, 'isSelected'> & {
    active: Ref<number>
    listRef: Ref<HTMLElement | undefined>
}
const MENU_CONTEXT_KEY: InjectionKey<MenuContext> = Symbol('SELECT_MENU')

export const useSelectMenu = ({ isSelected, onPick, options, disabled }: MenuOptions) => {
    const menuOpen = ref(false)
    const [active, setActive, resetActive] = useState(-1)
    const listRef = ref<HTMLElement>()
    const scrollToActive = () => {
        const el = listRef.value
        const idx = active.value
        if (!el) return
        const node = idx < 0 ? undefined : el.children[idx]
        if (!(node instanceof HTMLElement)) return
        const box = el.getBoundingClientRect()
        const rect = node.getBoundingClientRect()
        if (rect.top < box.top) el.scrollTop += rect.top - box.top
        else if (rect.bottom > box.bottom) el.scrollTop += rect.bottom - box.bottom
    }
    watch(menuOpen, val => {
        if (!val) return
        resetActive()
        nextTick(() => {
            const newActive = options.value.findIndex(opt => !opt.disabled && isSelected(opt.value))
            setActive(newActive)
            scrollToActive()
        })
    })
    watch(options, () => {
        if (!menuOpen.value) return
        resetActive()
        if (listRef.value) listRef.value.scrollTop = 0
    })
    const moveActive = (delta: number) => {
        const opts = options.value
        let idx = active.value < 0 ? (delta > 0 ? -1 : 0) : active.value
        for (let step = 0; step < opts.length; step++) {
            idx = (idx + delta + opts.length) % opts.length
            if (!opts[idx]?.disabled) {
                active.value = idx
                scrollToActive()
                return
            }
        }
    }
    const onTriggerClick = (ev: MouseEvent) => {
        if (disabled?.value) return
        const target = ev.target
        if (menuOpen.value && target instanceof HTMLElement && target.closest('input')) return
        menuOpen.value = !menuOpen.value
    }
    const onKeydown = (ev: KeyboardEvent) => {
        if (disabled?.value) return
        const { key } = ev
        if (key === 'ArrowDown' || key === 'ArrowUp') {
            menuOpen.value ? moveActive(key === 'ArrowDown' ? 1 : -1) : menuOpen.value = true
        } else if (key === 'Escape' && menuOpen.value) {
            menuOpen.value = false
        } else if (key === 'Enter' && menuOpen.value) {
            const opt = options.value[active.value] ?? options.value.find(opt => !opt.disabled)
            opt && !opt.disabled && onPick(opt)
        } else {
            return
        }
        ev.preventDefault()
    }
    provide(MENU_CONTEXT_KEY, { isSelected, listRef, active })
    return { menuOpen, onTriggerClick, onKeydown }
}

type MenuProps = {
    options: SelectOption[]
    onPick: ArgCallback<SelectOption>
}

export const SelectMenu = defineComponent<MenuProps>((props, { slots }) => {
    const menu = inject(MENU_CONTEXT_KEY)
    return () => (
        <Scrollbar
            ref={menu?.listRef}
            direction='vert'
            gutter='auto'
            class='max-h-65 [&::-webkit-scrollbar-thumb]:bg-fg-weak/30! [&::-webkit-scrollbar-thumb:hover]:bg-fg-weak/50!'
        >
            {props.options.map((opt, idx) => (
                <div
                    key={idx}
                    class={[
                        'ui-select-option flex items-center box-border min-h-8 px-2 py-1.5 rounded-md text-sm overflow-hidden',
                        opt.disabled
                            ? 'text-fg-disabled cursor-not-allowed'
                            : [
                                'text-fg cursor-pointer',
                                menu?.active.value === idx && 'bg-fill-light',
                                menu?.isSelected(opt.value) && 'text-primary font-medium',
                            ]
                    ]}
                    onMousedown={ev => ev.preventDefault()}
                    onMouseenter={() => !opt.disabled && menu && (menu.active.value = idx)}
                    onClick={() => props.onPick?.(opt)}
                >
                    <span class={[
                        'min-w-0 flex-1',
                        slots.default ? 'flex items-center overflow-hidden whitespace-nowrap' : 'truncate',
                    ]}>
                        {slots.default?.(opt) ?? labelOf(opt)}
                    </span>
                </div>
            ))}
        </Scrollbar>
    )
}, { props: ['options', 'onPick'] })