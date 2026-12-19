import type { CSSProperties, HTMLAttributes } from "vue"

type FontSize = 'extra-small' | 'small' | 'base' | 'medium' | 'large' | 'extra-large' | CSSProperties['fontSize']

export type BaseProps = Pick<
    CSSProperties,
    | 'position'
    | 'maxWidth' | 'lineHeight'
    | 'boxSizing' | 'cursor'
    | 'padding' | 'paddingTop' | 'paddingBlock' | 'paddingInline'
    | 'margin' | 'marginTop' | 'marginBottom' | 'marginBlock' | 'marginInline'
    | 'fontWeight' | 'textTransform'
    | 'borderRadius'
>
    & Pick<HTMLAttributes, 'class' | 'id'>
    & {
        fontSize?: FontSize
        width?: CSSProperties['width'] | true,
        minWidth?: CSSProperties['minHeight'] | true
        height?: CSSProperties['height'] | true,
        minHeight?: CSSProperties['minHeight'] | true
        inline?: boolean
        color?: 'text-primary' | 'text-secondary' | 'text-regular' | CSSProperties['color']
        bgColor?: CSSProperties['backgroundColor']
        shrink?: CSSProperties['flexShrink'] | true
        style?: CSSProperties
        onClick?: (ev: MouseEvent) => void
    }

export const ALL_BASE_PROPS: (keyof BaseProps)[] = [
    'margin', 'marginTop', 'marginBottom', 'marginBlock', 'marginInline',
    'maxWidth', 'minHeight', 'width', 'minWidth', 'height', 'lineHeight',
    'padding', 'paddingTop', 'paddingBlock', 'paddingInline',
    'position', 'boxSizing', 'cursor',
    'color', 'fontSize', 'fontWeight', 'bgColor', 'borderRadius', 'shrink',
    'inline', 'onClick', 'style', 'textTransform',
]

export const cvtPxScale = (val: number | string | undefined): string | undefined => typeof val === 'number' ? `${val}px` : val

const cvtFontSize = (v?: FontSize): CSSProperties['fontSize'] => {
    if (v === 'extra-small' || v === 'small'
        || v === 'base' || v === 'medium'
        || v === 'large' || v === 'extra-large'
    ) {
        return `var(--el-font-size-${v})`
    }
    return cvtPxScale(v)
}

const cvtColor = (color: BaseProps['color']): CSSProperties['color'] => {
    if (color === 'text-primary') return 'var(--el-text-color-primary)'
    if (color === 'text-secondary') return 'var(--el-text-color-secondary)'
    if (color === 'text-regular') return 'var(--el-text-color-regular)'
    return color
}

const mergeStyle = (target: CSSProperties, from: CSSProperties) =>
    Object.entries(from).forEach(([k, v]) => v !== undefined && (target[k as keyof CSSProperties] = v))

export const wrapStyle = (props: BaseProps, others: CSSProperties): CSSProperties => {
    const style: CSSProperties = {}
    mergeStyle(style, {
        position: props.position,
        width: props.width === true ? '100%' : cvtPxScale(props.width),
        minWidth: props.minWidth === true ? 0 : cvtPxScale(props.minWidth),
        height: props.height === true ? '100%' : cvtPxScale(props.height),
        lineHeight: cvtPxScale(props.lineHeight),
        minHeight: props.minHeight === true ? 0 : cvtPxScale(props.minHeight),
        boxSizing: props.boxSizing,
        cursor: props.cursor,
        margin: cvtPxScale(props.margin),
        marginInline: cvtPxScale(props.marginInline),
        marginBlock: cvtPxScale(props.marginBlock),
        marginTop: cvtPxScale(props.marginTop),
        marginBottom: cvtPxScale(props.marginBottom),
        maxWidth: cvtPxScale(props.maxWidth),
        padding: cvtPxScale(props.padding),
        paddingTop: cvtPxScale(props.paddingTop),
        paddingBlock: cvtPxScale(props.paddingBlock),
        paddingInline: cvtPxScale(props.paddingInline),
        color: cvtColor(props.color),
        backgroundColor: props.bgColor,
        fontSize: cvtFontSize(props.fontSize),
        fontWeight: props.fontWeight,
        textTransform: props.textTransform,
        borderRadius: cvtPxScale(props.borderRadius),
        flexShrink: props.shrink === true ? 0 : props.shrink,
    })
    mergeStyle(style, others)
    mergeStyle(style, props.style ?? {})
    return style
}