import type { ClassValue } from 'element-plus/es/utils/typescript.mjs'
import type { HTMLAttributes } from 'vue'

export type Variant = 'primary' | 'success' | 'info' | 'warning' | 'danger'

export type Size = 'small' | 'default' | 'large'

export type AttrProps = Pick<HTMLAttributes, 'class' | 'style'>

export type ClassSet<Key extends string> = Record<Key, ClassValue>