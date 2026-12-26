import { useState } from '@hooks'
import type { AttrProps } from '@pages/ui'
import { defineComponent, watch } from 'vue'

export type ImgProps = AttrProps & Partial<Pick<HTMLImageElement, 'src' | 'alt' | 'title'>> & {
    onLoad?: ArgCallback<Event>
    onError?: ArgCallback<Event>
    size?: number
}

export const Img = defineComponent<ImgProps>((props, ctx) => {
    const [imgErr, setImgErr] = useState(false)
    watch(() => props.src, () => setImgErr(false))
    const handleError = (event: Event) => {
        setImgErr(true)
        props?.onError?.(event)
    }

    // Fallback to default slot when image fails to load or src is not provided
    return () => !props.src || imgErr.value ? ctx.slots.default?.() : (
        <img
            src={props.src}
            alt={props.alt}
            title={props.title}
            onLoad={props.onLoad}
            onError={handleError}
            width={props.size}
            height={props.size}
            class={props.class}
        />
    )
}, { props: ['src', 'alt', 'title', 'onLoad', 'onError', 'size', 'class'] })