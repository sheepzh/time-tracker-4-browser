import type { AttrProps } from './common'

type Value = string | number

export type SelectOption = {
    value?: Value
    label?: string | number
    disabled?: boolean
    children?: SelectOption[]
}

export type SelectProps = AttrProps & ModelValue<Value | Value[] | undefined> & {
    options?: SelectOption[]
    placeholder?: string
    size?: 'small' | 'default'
    multiple?: boolean
    clearable?: boolean
    filterMethod?: ArgCallback<string>
    maxCollapseTags?: number
    disabled?: boolean
    loading?: boolean
}