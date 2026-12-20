import { useState } from '@hooks'
import { nextTick } from 'node:process'
import { ref, watch, type ToRefs } from 'vue'
import type { AttrProps } from './common'

export type SelectValue = string | number | null

export type SelectOption = {
    value: SelectValue
    label?: string
    disabled?: boolean
}

export type SelectBaseProps = AttrProps & {
    options: SelectOption[]
    placeholder?: string
    size?: 'small' | 'default'
    clearable?: boolean
    filterMethod?: ArgCallback<string>
    disabled?: boolean
}

export const labelOf = (opt?: SelectOption) => (opt?.label ?? opt?.value)?.toString()

type Props = ToRefs<Pick<SelectBaseProps, 'options' | 'disabled'>> & {
    iseSelected: (val: SelectValue) => boolean
    onPick: ArgCallback<SelectOption>
}

export const useSelectMenu = ({ iseSelected, onPick, options, disabled }: Props) => {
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
            const newActive = options.value.findIndex(opt => !opt.disabled && iseSelected(opt.value))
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
        if (key === 'ArrowDown') {
            menuOpen.value ? moveActive(-1) : menuOpen.value = true
        } else if (key === 'ArrowUp' && menuOpen.value) {
            moveActive(1)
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
    return { menuOpen, active, listRef, onTriggerClick, onKeydown }
}