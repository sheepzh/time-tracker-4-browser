import { ArrowLeft, ArrowRight, DArrowLeft, DArrowRight, MoreFilled } from '@element-plus/icons-vue'
import { useShadow } from '@hooks'
import { isInt } from 'typescript-guard'
import { computed, defineComponent, watch, type FunctionalComponent } from 'vue'
import { Icon } from './Icon'
import { Input } from './Input'
import { Select } from './Select'
import type { AttrProps } from './utils/common'
import { t } from './utils/i18n'

const PAGER_COUNT = 7
const MORE_STEP = PAGER_COUNT - 2

export type PaginationProps = AttrProps & {
    total: number
    currentPage?: number
    pageSize: number
    disabled?: boolean
    onChange?: (currentPage: number, pageSize: number) => void
}

type PagerButtonProps = AttrProps & {
    active?: boolean
    disabled?: boolean
    onClick: NoArgCallback
}

const PagerButton: FunctionalComponent<PagerButtonProps> = (
    { active, disabled, onClick },
    { attrs, slots }
) => (
    <button
        type='button'
        aria-current={active ? 'page' : undefined}
        class={[
            'inline-flex flex-none items-center justify-center box-border min-w-8 h-8 px-1',
            'border-0 rounded-xs bg-transparent text-sm outline-none',
            'focus-visible:outline-1 focus-visible:outline-solid focus-visible:outline-primary focus-visible:-outline-offset-1',
            'disabled:text-fg-placeholder disabled:cursor-not-allowed',
            active ? 'text-primary font-bold cursor-default' : 'text-fg enabled:hover:text-primary cursor-pointer',
            attrs.class,
        ]}
        disabled={disabled}
        onClick={() => !active && onClick()}
    >
        {slots.default?.()}
    </button>
)
PagerButton.props = ['active', 'disabled', 'onClick']

export const Pagination = defineComponent<PaginationProps>((props, { attrs }) => {
    const total = computed(() => Math.max(0, props.total))
    const pageCountOf = (size: number) => Math.max(1, Math.ceil(total.value / size))
    const pageCount = computed(() => pageCountOf(props.pageSize))
    const clampPage = (page: number, max: number) => Math.min(Math.max(1, page), max)
    const currentPage = computed(() => clampPage(props.currentPage ?? 1, pageCount.value))

    const change = (page: number, size: number) => {
        const nextPage = clampPage(page, pageCountOf(size))
        if (nextPage === currentPage.value && size === props.pageSize) return
        props.onChange?.(nextPage, size)
    }

    watch([pageCount, () => props.currentPage], ([count, page]) => {
        const raw = page ?? 1
        const clamped = clampPage(raw, count)
        if (clamped !== raw) props.onChange?.(clamped, props.pageSize)
    }, { immediate: true })

    const pager = computed(() => {
        const count = pageCount.value
        const page = currentPage.value
        const half = Math.floor(PAGER_COUNT / 2)
        const showPrevMore = count > PAGER_COUNT && page > half + 1
        const showNextMore = count > PAGER_COUNT && page < count - half
        const start = showPrevMore ? Math.min(page - (half - 1), count - PAGER_COUNT + 2) : 2
        const end = showNextMore ? Math.max(page + (half - 1), PAGER_COUNT - 1) : count - 1
        const pages = Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i)
        return { showPrevMore, showNextMore, pages }
    })

    const totalText = computed(() => t(msg => msg.pagination.total, { total: total.value }))

    const [pageText] = useShadow(() => currentPage.value.toString())

    const commitPage = () => {
        const parsed = Number.parseInt(pageText.value, 10)
        const next = Number.isNaN(parsed) ? currentPage.value : clampPage(parsed, pageCount.value)
        pageText.value = String(next)
        change(next, props.pageSize)
    }

    return () => (
        <div
            {...attrs}
            class={[
                'ui-pagination flex flex-none items-center justify-end gap-4 whitespace-nowrap select-none text-sm text-fg',
                attrs.class,
            ]}
        >
            <span class={['flex-none', props.disabled && 'text-fg-placeholder']}>
                {totalText.value}
            </span>
            <span class='flex-none'>
                <Select
                    class='w-32'
                    modelValue={props.pageSize}
                    options={[10, 20, 50, 100].map(value => ({
                        value,
                        label: t(msg => msg.pagination.perPage, { n: value }),
                    }))}
                    disabled={props.disabled}
                    onChange={val => isInt(val) && change(1, val)}
                />
            </span>
            <div class='flex flex-none items-center'>
                <PagerButton
                    disabled={props.disabled || currentPage.value <= 1}
                    onClick={() => change(currentPage.value - 1, props.pageSize)}
                >
                    <Icon class='text-xs rtl:-scale-x-100'><ArrowLeft /></Icon>
                </PagerButton>
                <PagerButton
                    active={currentPage.value === 1}
                    disabled={props.disabled}
                    onClick={() => change(1, props.pageSize)}
                >
                    {1}
                </PagerButton>
                {pager.value.showPrevMore && (
                    <PagerButton
                        class='group'
                        disabled={props.disabled}
                        onClick={() => change(currentPage.value - MORE_STEP, props.pageSize)}
                    >
                        <span class='group-hover:hidden group-focus-visible:hidden'>
                            <Icon class='text-xs'><MoreFilled /></Icon>
                        </span>
                        <span class='hidden group-hover:inline group-focus-visible:inline'>
                            <Icon class='text-xs rtl:-scale-x-100'><DArrowLeft /></Icon>
                        </span>
                    </PagerButton>
                )}
                {pager.value.pages.map(page => (
                    <PagerButton
                        key={page}
                        active={currentPage.value === page}
                        disabled={props.disabled}
                        onClick={() => change(page, props.pageSize)}
                    >
                        {page}
                    </PagerButton>
                ))}
                {pager.value.showNextMore && (
                    <PagerButton
                        class='group'
                        disabled={props.disabled}
                        onClick={() => change(currentPage.value + MORE_STEP, props.pageSize)}
                    >
                        <span class='group-hover:hidden group-focus-visible:hidden'>
                            <Icon class='text-xs'><MoreFilled /></Icon>
                        </span>
                        <span class='hidden group-hover:inline group-focus-visible:inline'>
                            <Icon class='text-xs rtl:-scale-x-100'><DArrowRight /></Icon>
                        </span>
                    </PagerButton>
                )}
                {pageCount.value > 1 && (
                    <PagerButton
                        active={currentPage.value === pageCount.value}
                        disabled={props.disabled}
                        onClick={() => change(pageCount.value, props.pageSize)}
                    >
                        {pageCount.value}
                    </PagerButton>
                )}
                <PagerButton
                    disabled={props.disabled || currentPage.value >= pageCount.value}
                    onClick={() => change(currentPage.value + 1, props.pageSize)}
                >
                    <Icon class='text-xs rtl:-scale-x-100'><ArrowRight /></Icon>
                </PagerButton>
            </div>
            <span class='flex flex-none items-center'>
                <span class='me-2'>{t(msg => msg.pagination.jumpTo)}</span>
                <Input
                    class='w-14 [&_input]:text-center'
                    modelValue={pageText.value}
                    disabled={props.disabled}
                    onChange={val => pageText.value = val}
                    onKeydown={({ key }) => key === 'Enter' && commitPage()}
                    onBlur={commitPage}
                />
                {t(msg => msg.pagination.pageUnit) && <span class='ms-2'>{t(msg => msg.pagination.pageUnit)}</span>}
            </span>
        </div>
    )
}, {
    inheritAttrs: false,
    props: ['total', 'currentPage', 'pageSize', 'disabled', 'onChange'],
})

