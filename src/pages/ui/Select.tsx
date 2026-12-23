import { ArrowDown, CircleClose } from '@element-plus/icons-vue'
import { stopPropagationAfter } from '@util/document'
import { computed, defineComponent, inject, ref, toRef, type ClassValue } from 'vue'
import { Icon } from './Icon'
import { Popover } from './Popover'
import { Scrollbar } from './Scrollbar'
import { FORM_ITEM_ERROR } from './utils/form'
import { labelOf, normalizeOptions, useSelectMenu, type SelectBaseProps, type SelectOption, type SelectValue } from './utils/select'

export type { SelectOption, SelectValue } from './utils/select'

type SelectProps = SelectBaseProps & ModelValue<SelectValue | undefined> & {
    filterMethod?: ArgCallback<string>
}

export type SelectInstance = {
    openMenu: NoArgCallback
}

export const Select = defineComponent<SelectProps>((props, { slots, attrs, expose }) => {
    const size = toRef(props, 'size', 'default')
    const options = computed(() => normalizeOptions(props.options))
    const formItemError = inject(FORM_ITEM_ERROR, undefined)
    const selected = computed(() => options.value.find(opt => opt.value === props.modelValue))
    const pick = (opt: SelectOption) => {
        if (opt.disabled) return
        props.onChange?.(opt.value)
        menuOpen.value = false
    }
    const showClear = computed(() => props.clearable && selected.value != undefined)

    const { menuOpen, active, listRef, onTriggerClick, onKeydown } = useSelectMenu({
        options,
        disabled: toRef(props, 'disabled'),
        isSelected: val => selected.value?.value === val,
        onPick: pick,
    })

    const inputRef = ref<HTMLInputElement>()
    const renderInput = (cls: ClassValue, placeholder?: string) => <input
        ref={inputRef}
        class={[
            'm-0 p-0 border-0 outline-none bg-transparent font-[inherit] text-start text-fg placeholder:text-fg-placeholder',
            cls,
        ]}
        placeholder={placeholder}
        onInput={({ target }) => target instanceof HTMLInputElement && props.filterMethod?.(target.value)}
    />

    expose({ openMenu: () => menuOpen.value = true } satisfies SelectInstance)

    return () => (
        <Popover
            visible={menuOpen.value}
            onChange={val => menuOpen.value = val}
            trigger='manual'
            class={['ui-select', attrs.class]}
            panelClass={'ui-select-panel p-1.5! max-w-[min(480px,calc(100vw-16px))]'}
            v-slots={{
                reference: () => (
                    <div
                        {...attrs}
                        class={[
                            'ui-select-trigger group flex flex-wrap items-center box-border gap-1 w-full min-w-0 py-0.5',
                            'border border-solid rounded bg-surface transition-colors duration-100 outline-none',
                            size.value === 'small' && 'px-2 text-xs h-6',
                            size.value === 'default' && 'px-2.5 text-sm h-8',
                            props.disabled
                                ? 'border-line-lighter bg-fill-light text-fg-disabled cursor-not-allowed'
                                : [
                                    'cursor-pointer',
                                    formItemError?.value
                                        ? 'border-danger'
                                        : ['border-line hover:border-primary', menuOpen.value && 'border-primary']
                                ],
                        ]}
                        tabindex={props.disabled ? undefined : 0}
                        onClick={onTriggerClick}
                        onKeydown={onKeydown}
                    >
                        {slots.prefix && <span class='flex-none text-fg-placeholder'>{slots.prefix()}</span>}
                        <span class='flex-1 min-w-0 flex flex-wrap items-center gap-1'>
                            {props.filterMethod && menuOpen.value
                                ? renderInput('h-full w-full min-w-0', labelOf(selected.value) ?? props.placeholder)
                                : selected.value ? (
                                    <span class={['flex-1 min-w-0', slots.default ? 'flex items-center overflow-hidden' : 'truncate']}>
                                        {slots.default?.({ item: selected.value }) ?? labelOf(selected.value)}
                                    </span>
                                ) : <span class='flex-1 min-w-0 truncate text-fg-placeholder'>{props.placeholder ?? ''}</span>}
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
                            onClick={ev => stopPropagationAfter(ev, () => props.onChange?.(undefined))}
                        >
                            <Icon><CircleClose /></Icon>
                        </span>
                    </div>
                ),
                default: () => (
                    <Scrollbar ref={listRef} direction='vert' gutter='auto' class='max-h-65'>
                        {options.value.map((opt, idx) => (
                            <div
                                key={idx}
                                class={[
                                    'ui-select-option flex items-center box-border min-h-8 px-2 py-1.5 rounded-md text-sm overflow-hidden',
                                    opt.disabled
                                        ? 'text-fg-disabled cursor-not-allowed'
                                        : [
                                            'text-fg cursor-pointer',
                                            active.value === idx && 'bg-fill-light',
                                            selected.value?.value === opt.value && 'text-primary font-medium',
                                        ]
                                ]}
                                onMousedown={ev => ev.preventDefault()}
                                onMouseenter={() => !opt.disabled && (active.value = idx)}
                                onClick={() => pick(opt)}
                            >
                                <span class={[
                                    'min-w-0 flex-1',
                                    slots.default ? 'flex items-center overflow-hidden whitespace-nowrap' : 'truncate',
                                ]}>
                                    {slots.default?.({ item: opt }) ?? labelOf(opt)}
                                </span>
                            </div>
                        ))}
                    </Scrollbar>
                )
            }}
        />
    )
}, { props: ['modelValue', 'onChange', 'options', 'placeholder', 'size', 'clearable', 'filterMethod', 'disabled'] })