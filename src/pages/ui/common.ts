import type { HTMLAttributes } from 'vue'

export type Variant = 'primary' | 'success' | 'info' | 'warning' | 'danger'

export type Size = 'small' | 'default' | 'large'

export type AttrProps = Pick<HTMLAttributes, 'class'>
