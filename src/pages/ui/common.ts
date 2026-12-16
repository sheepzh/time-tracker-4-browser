import type { HTMLAttributes } from 'vue'

export type Variant = 'primary' | 'success' | 'info' | 'warning' | 'danger'

export type Color = Variant | 'fg' | 'fg-strong' | 'fg-weak'

export type FontSize = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl'

export type AttrProps = Pick<HTMLAttributes, 'class' | 'style'>