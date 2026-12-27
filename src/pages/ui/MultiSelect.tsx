import { ArrowDown, CircleClose } from '@element-plus/icons-vue'
import { useElementSize } from '@hooks'
import { stopPropagationAfter } from '@util/document'
import { computed, defineComponent, inject, ref, toRef, watch } from 'vue'
import { Icon } from './Icon'
import { Popover } from './Popover'
import { Tag } from './Tag'
import { FORM_ITEM_ERROR } from './utils/form'
import { labelOf, normOptions, SelectMenu, useSelectMenu, type SelectBaseProps, type SelectOption, type SelectValue } from './utils/select'

type Props = SelectBaseProps & ModelValue<SelectValue[]>

const GAP = 4

export const MultiSelect = defineComponent<Props>((props, { attrs: { class: cls, ...attrs }, slots }) => {
    const formItemError = inject(FORM_ITEM_ERROR, undefined)
    const size = toRef(props, 'size', 'default')
    const options = computed(() => normOptions(props.options))

    const toggle = (val: SelectValue) => {
        const curr = props.modelValue
        const next = curr.includes(val) ? curr.filter(c => c !== val) : [...curr, val]
        props.onChange?.(next)
    }
    const remove = (val: SelectValue) => props.onChange?.(props.modelValue.filter(v => v !== val))
    const onPick = (opt: SelectOption) => !opt.disabled && toggle(opt.value)
    const isSelected = (val: SelectValue) => props.modelValue.includes(val)

    const { menuOpen, active, listRef, onTriggerClick, onKeydown } = useSelectMenu({
        options, disabled: toRef(props, 'disabled'),
        isSelected, onPick,
    })
    const showClear = computed(() => !props.disabled && props.clearable && props.modelValue)
    const tags = computed(() =>
        props.modelValue.map(value => options.value.find(o => o.value === value) ?? { value })
    )
    const tagsRef = ref<HTMLElement>()
    const measureRef = ref<HTMLElement>()
    const tagsSize = useElementSize(tagsRef)
    const tagWidths = ref<number[]>([])
    const moreWidth = ref(0)
    const closable = computed(() => !props.disabled)
    watch([tags, closable, measureRef], () => {
        const count = tags.value.length
        const children = Array.from(measureRef.value?.children ?? [])
        tagWidths.value = children.slice(0, count).map(el => el.getBoundingClientRect().width)
        moreWidth.value = children[count]?.getBoundingClientRect().width ?? 0
    }, { flush: 'post' })
    const visibleCount = computed(() => {
        const count = tags.value.length
        const widths = tagWidths.value
        const width = tagsSize.value.w
        if (!width || widths.length !== count) return count
        const total = widths.reduce((sum, w, i) => sum + w + (i ? GAP : 0), 0)
        if (total <= width) return count
        let used = 0
        const overflow = widths.findIndex((w, i) => {
            used += (i ? GAP : 0) + w
            return used + GAP + moreWidth.value > width
        })
        return overflow < 0 ? count : Math.max(1, overflow)
    })

    const renderTag = (opt: SelectOption, idx: number) => (
        <Tag
            key={`${opt.value}-${idx}`}
            size='small'
            class='min-w-0 max-w-full'
            closable={closable.value}
            onClose={() => remove(opt.value)}
        >
            <span class='min-w-0 truncate'>
                {slots.default?.(opt) ?? labelOf(opt)}
            </span>
        </Tag>
    )
    const renderMoreTag = (count: number) => <Tag type='info' size='small' class='flex-none'>+{count}</Tag>

    return () => (
        <Popover
            visible={menuOpen.value}
            onChange={val => menuOpen.value = val}
            trigger='manual'
            class={['ui-multi-select', cls ?? 'w-full']}
            panelClass='p-1.5! max-w-[min(480px,calc(100vw-16px))]'
            v-slots={{
                reference: () => (
                    <div
                        {...attrs}
                        class={[
                            'ui-multi-select-trigger group flex flex-wrap items-center box-border gap-1 w-full min-w-0 py-0.5',
                            'border border-solid rounded bg-surface transition-colors duration-100 outline-none',
                            size.value === 'small' && 'px-2 text-xs min-h-6',
                            size.value === 'default' && 'px-2.5 text-sm min-h-8',
                            props.disabled
                                ? 'border-line-light bg-fill-light text-fg-disabled cursor-not-allowed'
                                : [
                                    'cursor-pointer',
                                    formItemError?.value ? 'border-danger' : [
                                        'border-line hover:border-primary',
                                        menuOpen.value && 'border-primary',
                                    ]
                                ]
                        ]}
                        tabindex={props.disabled ? undefined : 0}
                        onClick={onTriggerClick}
                        onKeydown={onKeydown}
                    >
                        {slots.prefix && <span class='flex-none text-fg-placeholder'>{slots.prefix()}</span>}
                        {tags.value.length
                            ? tags.value.slice(0, visibleCount.value).map(renderTag)
                            : <span class='flex-1 min-w-0 truncate text-fg-placeholder'>{props.placeholder ?? ''}</span>
                        }
                        {visibleCount.value < tags.value.length && renderMoreTag(tags.value.length - visibleCount.value)}
                        <span
                            ref={measureRef}
                            class='absolute top-0 inset-s-0 invisible flex items-center gap-1 w-max pointer-events-none'
                        >
                            {tags.value.map(renderTag)}
                            {renderMoreTag(tags.value.length)}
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
                            onClick={ev => stopPropagationAfter(ev, () => props.onChange?.([]))}
                        >
                            <Icon><CircleClose /></Icon>
                        </span>
                    </div>
                ),
                default: () => <SelectMenu
                    ref={listRef}
                    options={options.value}
                    isSelected={val => props.modelValue.includes(val)}
                    active={active.value}
                    onActivate={val => active.value = val}
                    onPick={onPick}
                    v-slots={{ default: slots.default }}
                />,
            }}
        />
    )
}, { props: ['modelValue', 'onChange', 'options', 'placeholder', 'size', 'clearable', 'disabled'] })