import { ArrowDown, CircleClose } from '@element-plus/icons-vue'
import { stopPropagationAfter } from '@util/document'
import { computed, defineComponent, inject, ref, toRef, watch } from 'vue'
import type { AttrProps } from './common'
import { Icon } from './Icon'
import { Popover } from './Popover'
import { FORM_ITEM_KEY } from './utils/form'
type Value = string | number

export type SelectOption = {
    value: Value | undefined
    label?: string | number
    disabled?: boolean
}

export type SelectProps = AttrProps & ModelValue<Value | Value[] | undefined> & {
    options: SelectOption[]
    placeholder?: string
    size?: 'small' | 'default'
    multiple?: boolean
    clearable?: boolean
    filterMethod?: true | ArgCallback<string>
    maxCollapseTags?: number
    disabled?: boolean
}

const useFilter = (method: SelectProps['filterMethod']) => {
    const query = ref('')
    const inputRef = ref<HTMLElement>()
    const external = typeof method === 'function' ? method : undefined
}

export const Select = defineComponent<SelectProps>((props, { slots, attrs, expose }) => {
    const size = toRef(props, 'size', 'default')
    const formItem = inject(FORM_ITEM_KEY, undefined)
    const menuOpen = ref(false)
    const activeIndex = ref(-1)
    const filter = useFilter(props.filterMethod)
    const changeOpen = () => {
        // todo
    }

    const selected = ref<Value[]>([])
    watch(selected, val => props.onChange?.(props.multiple ? val : val[0]))

    const showClear = computed(() => props.clearable && selected.value.length)
    const eventToDo = () => {
        /** todo */
    }

    return () => (
        <Popover
            visible={menuOpen.value}
            onChange={changeOpen}
            trigger='manual'
            bare
            class={['ui-select w-full', attrs.class]}
            panelClass={[
                'ui-select-panel rounded border border-solid'
            ]}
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
                                ? 'border-line-light bg-fill-light text-fg-disabled cursor-not-allowed'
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
                            {/* {todo} */}
                        </span>
                        <Icon class={[
                            'flex-none text-fg-placeholder text-xs transition-transform duration-200',
                            menuOpen.value && 'rotate-180',
                            showClear.value && 'group-hover:hidden',
                        ]}>
                            <ArrowDown />
                        </Icon>
                        {showClear.value && (
                            <span
                                v-show={showClear.value}
                                class='hidden group-hover:inline-flex items-center flex-none text-fg-placeholder text-sm cursor-pointer hover:text-fg-weak'
                                onMousedown={eventToDo}
                                onClick={ev => stopPropagationAfter(ev, () => selected.value = [])}
                            >
                                <Icon><CircleClose /></Icon>
                            </span>
                        )}
                    </div >
                )
            }}
        />
    )
})