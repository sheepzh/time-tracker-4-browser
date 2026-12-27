import { More } from '@element-plus/icons-vue'
import type { FunctionalComponent } from 'vue'
import { Button } from './Button'
import { Scrollbar } from './Scrollbar'
import { t } from './utils/i18n'

type Props = {
    minWidth?: number
    loading?: boolean
    end?: boolean
    loadMore?: NoArgCallback
}

const ScrollList: FunctionalComponent<Props> = (props, { slots }) => {
    const handleScroll = ({ currentTarget: t }: Event) => {
        if (!(t instanceof HTMLElement)) return
        if (t.scrollTop + t.clientHeight >= t.scrollHeight) props.loadMore?.()
    }
    return (
        <div class='flex flex-col gap-2.5'>
            <Scrollbar class='size-full' onScroll={handleScroll}>
                <div
                    class='grid w-full gap-[.6em]'
                    style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${props.minWidth ?? 350}px, 1fr))` }}
                >
                    {slots.default?.()}
                </div>
            </Scrollbar>
            <div v-show={props.loadMore} class='flex w-full justify-center mb-5'>
                {props.end
                    ? <p class='h-5 w-full text-center text-fg-weak'>{t(msg => msg.noMore)}</p>
                    : <Button effect='text' icon={More} onClick={props.loadMore} loading={props.loading} />
                }
            </div>
        </div>
    )
}

export default ScrollList