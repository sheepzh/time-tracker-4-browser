import { ArrowDown, CircleClose } from '@element-plus/icons-vue'
import { useShadow, useState } from '@hooks'
import { stopPropagationAfter } from '@util/document'
import { computed, defineComponent, inject, ref, toRef, watch, type ClassValue, type Ref } from 'vue'
import type { AttrProps } from './common'
import { Icon } from './Icon'
import { Popover } from './Popover'
import { Scrollbar } from './Scrollbar'
import { Tag } from './Tag'
import { FORM_ITEM_KEY } from './utils/form'

type Value = string | number | null

export type SelectOption = {
    value: Value
    label?: string | number
    disabled?: boolean
}

export type SelectProps = AttrProps & {
    modelValue?: Value | Value[] | undefined
    onChange?: (first: Value | undefined, selected: Value[]) => void
    options: SelectOption[]
    placeholder?: string
    size?: 'small' | 'default'
    multiple?: boolean
    clearable?: boolean
    filterMethod?: true | ArgCallback<string>
    maxCollapseTags?: number
    disabled?: boolean
}

const useFilter = (method: Ref<SelectProps['filterMethod']>) => {
    const [query, setQuery, clear] = useState('')
    watch(query, val => typeof method.value === 'function' && method.value(val))
    const inputRef = ref<HTMLInputElement>()
    const handleInput = ({ target }: Event) => {
        if (method.value === undefined || !(target instanceof HTMLInputElement)) return
        setQuery(target.value)
    }
    const local = computed(() => method.value === true ? query.value : '')
    const renderInput = (cls: ClassValue, placeholder?: string) => <input
        ref={inputRef}
        class={[
            'm-0 p-0 border-0 outline-none bg-transparent font-[inherit] text-start text-fg placeholder:text-fg-placeholder',
            cls,
        ]}
        value={query.value}
        placeholder={placeholder}
        onInput={handleInput}
    />
    return { local, renderInput, clear }
}

const useSelection = (props: SelectProps) => {
    const [selected] = useShadow<Value[]>(() => {
        const { modelValue } = props
        if (modelValue === undefined) return []
        return Array.isArray(modelValue) ? modelValue : [modelValue]
    })
    const setSelected = (val: Value[]) => {
        selected.value = val
        props.onChange?.(val[0], val)
    }
    const onClick = (val?: Value) => {
        if (props.multiple) {
            const curr = selected.value
            if (val === undefined) return
            const newVal = curr.includes(val) ? curr.filter(v => v !== val) : [...curr, val]
            setSelected(newVal)
        } else {
            setSelected(val === undefined ? [] : [val])
        }
    }
    const onRemove = (val: Value) => {
        if (!props.multiple) return
        const newVal = selected.value.filter(value => value !== val)
        setSelected(newVal)
    }
    return { selected, setSelected, onClick, onRemove }
}

const labelOf = (opt?: SelectOption) => (opt?.label ?? opt?.value)?.toString()

export const Select = defineComponent<SelectProps>((props, { slots, attrs, expose }) => {
    const size = toRef(props, 'size', 'default')
    const formItem = inject(FORM_ITEM_KEY, undefined)
    const menuOpen = ref(false)
    watch(menuOpen, val => {
        if (!val) return
        filter.clear()
        activeIndex.value = -1
    })
    const activeIndex = ref(-1)
    const filter = useFilter(toRef(props, 'filterMethod'))
    const selection = useSelection(props)
    const available = computed(() => {
        const key = filter.local.value?.trim()?.toLowerCase()
        if (!key) return props.options
        return props.options.filter(opt => labelOf(opt)?.toLowerCase().includes(key))
    })
    const showClear = computed(() => props.clearable && selection.selected.value.length)

    const eventToDo = () => {
        /** todo */
    }

    const renderOption = (item: SelectOption) => slots.default?.({ item }) ?? labelOf(item)

    const renderTriggerContent = () => {
        const { filterMethod, placeholder, multiple, maxCollapseTags } = props
        const filtering = filterMethod && menuOpen.value
        const tags = selection.selected.value.map(
            value => props.options.find(o => o.value === value) ?? { value }
        )
        if (!filtering && !tags.length) {
            return <span class='flex-1 min-w-0 truncate text-fg-placeholder'>{placeholder ?? ''}</span>
        }
        if (!multiple) {
            const curr = tags[0]
            return filtering
                ? filter.renderInput('h-full w-full min-w-0', labelOf(curr)?.toString() ?? placeholder)
                : <span class={['flex-1 min-w-0', slots.default ? 'flex items-center overflow-hidden' : 'truncate']}>
                    {curr && renderOption(curr)}
                </span>
        }

        const shown = tags.slice(0, maxCollapseTags || tags.length)
        const left = tags.length - shown.length
        return <>
            {shown.map((opt, i) => (
                <Tag
                    key={`${opt.value}-${i}`} size='small'
                    closable={!props.disabled} onClose={() => selection.onRemove(opt.value)}
                >
                    {renderOption(opt)}
                </Tag>
            ))}
            {left > 0 && <Tag size='small' type='info'>+{left}</Tag>}
            {filtering && filter.renderInput('min-w-4', tags.length ? undefined : placeholder)}
        </>
    }

    return () => (
        <Popover
            visible={menuOpen.value}
            onChange={val => menuOpen.value = val}
            trigger='manual'
            class={['ui-select w-full', attrs.class]}
            panelClass={'ui-select-panel p-1.5! max-w-[min(480px,calc(100vw-16px))]'}
            v-slots={{
                reference: () => (
                    <div
                        {...attrs}
                        class={[
                            'ui-select-trigger group flex flex-wrap items-center box-border gap-1 w-full min-w-0 py-0.5',
                            'border border-solid rounded bg-surface transition-colors duration-100 cursor-pointer outline-none',
                            size.value === 'small' && [
                                'px-2 text-xs',
                                props.multiple ? 'min-h-6' : 'h-6',
                            ],
                            size.value === 'default' && [
                                'px-2.5 text-sm',
                                props.multiple ? 'min-h-8' : 'h-8',
                            ],
                            props.disabled
                                ? 'border-line-lighter bg-fill-light text-fg-disabled cursor-not-allowed'
                                : formItem?.error.value
                                    ? 'border-danger'
                                    : ['border-line hover:border-primary', menuOpen.value && 'border-primary'],
                        ]}
                        tabindex={props.disabled ? undefined : 0}
                        onClick={eventToDo}
                        onKeydown={eventToDo}
                    >
                        {slots.prefix && <span class='flex-none text-fg'>{slots.prefix()}</span>}
                        <span class='flex-1 min-w-0 flex flex-wrap items-center gap-1'>
                            {renderTriggerContent()}
                        </span>
                        <Icon class={[
                            'flex-none text-fg-placeholder text-xs transition-transform duration-200',
                            menuOpen.value && 'rotate-180',
                            showClear.value && 'group-hover:hidden',
                        ]}>
                            <ArrowDown />
                        </Icon>
                        <span
                            v-show={showClear.value}
                            class='hidden group-hover:inline-flex items-center flex-none text-fg-placeholder text-sm cursor-pointer hover:text-fg-weak'
                            onMousedown={eventToDo}
                            onClick={ev => stopPropagationAfter(ev, () => selection.setSelected([]))}
                        >
                            <Icon><CircleClose /></Icon>
                        </span>
                    </div >
                ),
                default: () => (
                    <Scrollbar direction='vert' class='max-h-65'>
                        {available.value.map((opt, idx) => (
                            <div
                                key={idx}
                                class={[
                                    'ui-select-option flex items-center box-border min-h-8 px-2 py-1.5 rounded-md text-sm cursor-pointer overflow-hidden',
                                    opt.disabled
                                        ? 'text-fg-disabled cursor-not-allowed'
                                        : [
                                            'text-fg hover:bg-fill-light',
                                            activeIndex.value === idx && 'bg-fill-light',
                                            selection.selected.value.some(v => v === opt.value) && 'text-primary font-medium',
                                        ]
                                ]}
                                onMousedown={ev => ev.preventDefault()}
                                onMouseenter={() => !opt.disabled && (activeIndex.value = idx)}
                                onClick={() => selection.onClick(opt.value)}
                            >
                                <span class={[
                                    'min-w-0 flex-1',
                                    slots.default ? 'flex items-center overflow-hidden whitespace-nowrap' : 'truncate',
                                ]}>
                                    {renderOption(opt)}
                                </span>
                            </div>
                        ))}
                    </Scrollbar>
                )
            }}
        />
    )
})