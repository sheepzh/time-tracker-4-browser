import { changeSitesCate } from '@api/sw/site'
import CateEdit from '@app/components/common/CateEdit'
import { useCategory } from '@app/context'
import { t } from '@app/locale'
import { SITE_ANALYSIS_ROUTE, type SiteAnalysisQuery } from '@app/router/constants'
import { Delete, Stopwatch } from '@element-plus/icons-vue'
import { useRemoteValue, useTabGroups } from '@hooks'
import { ConfirmButton } from '@pages/components'
import { Button, Tooltip, Typo } from '@pages/ui'
import { fmtDur } from '@pages/util/time'
import { CATE_NOT_SET_ID } from '@util/site'
import { getComposition, getRelatedCateId, isCate, isDimension, isGroup, isSite } from '@util/stat'
import { computed, defineComponent } from 'vue'
import { useRouter } from 'vue-router'
import { computeDeleteConfirmMsg, handleDelete } from '../common'
import CompositionTable from '../components/CompositionTable'
import TooltipSiteList from '../components/TooltipSiteList'
import { useRecord } from '../context'

type CateCellProps = {
    value: tt4b.stat.Row
    onChange: (key: tt4b.site.SiteKey, newCate: number | undefined) => void
}

export const CateCell = defineComponent<CateCellProps>(props => {
    const cate = useCategory()
    const cateId = computed(() => isGroup(props.value) ? undefined : getRelatedCateId(props.value))
    const cateName = computed(() => cateId.value === CATE_NOT_SET_ID
        ? t(msg => msg.shared.cate.notSet)
        : cate.all.find(c => c.id === cateId.value)?.name)
    return () => (
        <div class='flex min-w-0 justify-start'>
            {isCate(props.value) && cateId.value !== undefined && <Tooltip offset={10} placement='left' panelClass='pe-0' v-slots={{
                content: () => isCate(props.value) && <TooltipSiteList value={props.value.mergedRows} />,
                default: () => <Typo class={[
                    'text-xs',
                    cateId.value === CATE_NOT_SET_ID ? 'text-fg-placeholder' : 'text-primary',
                ]} >
                    {cateName.value}
                </Typo>
            }} />}
            {isSite(props.value) && <CateEdit
                modelValue={cateId.value}
                onChange={v => {
                    if (!isSite(props.value)) return
                    changeSitesCate(v, props.value.siteKey)
                    props.onChange(props.value.siteKey, v)
                }}
            />}
        </div>
    )
}, { props: ['value', 'onChange'] })


type TimeCellProps = {
    value: tt4b.stat.Row
    dimension: tt4b.core.Dimension | tt4b.core.DimensionOptional
}

export const TimeCell = defineComponent<TimeCellProps>((props,) => {
    const { filter } = useRecord()
    const remote = useRemoteValue()
    const value = computed(() => props.value[props.dimension])
    const fmt = (val: number | undefined) => val === undefined ? '' : fmtDur(val, { format: filter.timeFormat })
    return () => (
        <Tooltip
            disabled={!remote.value || !isDimension(props.dimension)}
            placement='top'
            offset={10}
            v-slots={{
                default: () => fmt(value.value),
                content: () => <CompositionTable
                    formatter={fmt}
                    data={isDimension(props.dimension) ? getComposition(props.value, props.dimension) : []}
                />,
            }}
        />
    )
}, { props: ['dimension', 'value'] })

type ActionCellProps = {
    value: tt4b.stat.Row
    onDelete: NoArgCallback
}

const analysisVisible = (row: tt4b.stat.Row) => !isCate(row) || row.cateKey !== CATE_NOT_SET_ID

const deleteVisible = (row: tt4b.stat.Row) => !isCate(row) && !(isSite(row) && row.siteKey.type === 'merged')

export const Actions = defineComponent<ActionCellProps>(props => {
    const { filter } = useRecord()
    const remote = useRemoteValue()
    const { groupMap } = useTabGroups()
    const router = useRouter()

    const jump2Analysis = () => {
        const query: SiteAnalysisQuery | undefined = isCate(props.value)
            ? { cateId: props.value.cateKey.toString() }
            : isSite(props.value) ? { ...props.value.siteKey } : undefined
        query && router.push({ path: SITE_ANALYSIS_ROUTE, query })
    }

    return () => <div class='flex gap-2 mx-5'>
        <Button
            v-show={analysisVisible(props.value)}
            icon={Stopwatch}
            size="small"
            effect='link'
            type="primary"
            onClick={jump2Analysis}
        >
            {t(msg => msg.item.operation.analysis)}
        </Button>
        <ConfirmButton
            visible={!remote.value && deleteVisible(props.value)}
            buttonProps={{ icon: Delete, type: 'danger', size: 'small', effect: 'link' }}
            buttonText={t(msg => msg.button.delete)}
            confirmText={computeDeleteConfirmMsg(props.value, filter, groupMap.value)}
            onConfirm={() => handleDelete(props.value, filter).then(props.onDelete)}
        />
    </div>
}, { props: ['value', 'onDelete'] })