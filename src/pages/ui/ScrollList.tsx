import { More } from '@element-plus/icons-vue'
import { defineComponent, inject, provide, shallowRef, watch, type ClassValue, type InjectionKey } from 'vue'
import { Button } from './Button'
import { Scrollbar } from './Scrollbar'
import { t, tN } from './utils/i18n'

type Props = {
    data: any[]
    loading?: boolean
    loadMore?: NoArgCallback
    class?: ClassValue
}

type ScrollListContext = {
    isSelected: (row: any) => boolean
    toggle: (row: any) => void
}

const SELECTION_KEY: InjectionKey<ScrollListContext> = Symbol('scroll-list-selection')

export const useScrollList = () => inject(SELECTION_KEY, undefined)

export const ScrollList = defineComponent<Props>((props, { slots }) => {
    const selected = shallowRef(new Set())
    watch(() => props.data, list => {
        const set = new Set(list)
        const next = new Set([...selected.value].filter(e => set.has(e)))
        next.size !== selected.value.size && (selected.value = next)
    })
    provide(SELECTION_KEY, {
        isSelected: row => selected.value.has(row),
        toggle: row => {
            const next = new Set(selected.value)
            next.has(row) ? next.delete(row) : next.add(row)
            selected.value = next
        }
    })

    const keys = new WeakMap<any, number>()
    let seq = 1
    const getKey = (item: any): number => {
        let key = keys.get(item)
        if (!key) keys.set(item, key = ++seq)
        return key
    }
    const handleScroll = ({ currentTarget: t }: Event) => {
        if (!(t instanceof HTMLElement)) return
        if (t.scrollTop + t.clientHeight >= t.scrollHeight) props.loadMore?.()
    }
    return () => (
        <div class='flex flex-col gap-2.5'>
            {selected.value.size > 0 && slots.batch && (
                <div class='flex items-center justify-between p-2.5 bg-fill-light rounded-md gap-1'>
                    <span class='text-fg-weak'>
                        {tN(msg => msg.nSelected, {
                            n: <span class='font-semibold'>{selected.value.size}</span>
                        })}
                    </span>
                    <div class='flex gap-1'>
                        {slots.batch([...selected.value])}
                    </div>
                </div>
            )}
            <Scrollbar class='size-full' direction='vert' gutter='auto' onScroll={handleScroll}>
                <div class={['grid w-full gap-[.6em]', props.class]}>
                    {props.data.map(item => (
                        <div key={getKey(item)} class='grid grid-rows-1 [content-visibility:auto] [content-intrinsic-size:auto_150px]'>
                            {slots.default?.(item)}
                        </div>
                    ))}
                </div>
            </Scrollbar>
            <div class='flex w-full justify-center mb-5'>
                {props.loadMore
                    ? <Button effect='text' icon={More} onClick={props.loadMore} loading={props.loading} />
                    : <p class='h-5 w-full text-center text-fg-weak'>{t(msg => msg.noMore)}</p>
                }
            </div>
        </div>
    )
}, { props: ['data', 'loading', 'loadMore', 'class'] })