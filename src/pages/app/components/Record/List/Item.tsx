
import HostAlert from '@app/components/common/HostAlert'
import { useCategory } from '@app/context'
import { Calendar, Delete, Mouse, QuartzWatch } from "@element-plus/icons-vue"
import { useRemoteValue } from '@hooks'
import { ConfirmButton } from '@pages/components'
import { Card, Checkbox, Divider, Icon, Tag, Tooltip, Typo, useScrollList } from '@pages/ui'
import { cvt2LocaleDate, fmtDur } from '@pages/util/time'
import { getComposition, isCate, isSite } from "@util/stat"
import { computed, defineComponent, type FunctionalComponent } from "vue"
import { computeDeleteConfirmMsg, handleDelete } from "../common"
import CompositionTable from "../components/CompositionTable"
import TooltipSiteList from "../components/TooltipSiteList"
import { useRecord } from "../context"

type Props = {
    value: tt4b.stat.Row
    onDelete?: ArgCallback<tt4b.stat.Row>
}

const SiteTitle: FunctionalComponent<{ value: tt4b.stat.SiteRow, cateNames: Record<number, string> }> = ({
    value: { siteKey, mergedRows, iconUrl, cateId }, cateNames,
}) => <>
        <Tooltip
            placement="bottom"
            trigger="click"
            disabled={siteKey.type !== 'merged'}
            v-slots={{
                content: () => <TooltipSiteList value={mergedRows ?? []} />,
                default: () => <HostAlert value={siteKey} iconUrl={iconUrl} clickable={false} />,
            }}
        />
        {!!cateId && !!cateNames[cateId] && <Tag size='small'>{cateNames[cateId]}</Tag>}
    </>

export const Item = defineComponent<Props>(props => {
    const { nameMap } = useCategory()
    const { filter } = useRecord()
    const remote = useRemoteValue()
    const scroll = useScrollList()
    const formatter = (focus: number): string => fmtDur(focus, { format: filter?.timeFormat })
    const { date, focus, time } = props.value

    const canDelete = computed(() => isSite(props.value) && !filter.siteMerge && !remote.value)
    const onDelete = async () => {
        await handleDelete(props.value, filter)
        props.onDelete?.(props.value)
    }

    return () => (
        <Card shadow='never' bodyClass='p-4'>
            <div class='flex justify-between'>
                <div class='inline-flex items-center gap-0.5'>
                    <Checkbox
                        v-show={canDelete.value && !!scroll}
                        size="small"
                        modelValue={scroll?.isSelected(props.value)}
                        onChange={() => scroll?.toggle(props.value)}
                        class='h-full'
                    />
                    {isCate(props.value) && <Typo class='text-xs'>{nameMap[props.value.cateKey]}</Typo>}
                    {isSite(props.value) && <SiteTitle value={props.value} cateNames={nameMap} />}
                </div>
                <ConfirmButton
                    visible={canDelete.value}
                    buttonProps={{ icon: Delete, type: 'danger', effect: 'text', size: 'small', class: 'p-0' }}
                    confirmText={computeDeleteConfirmMsg(props.value, filter, {})}
                    onConfirm={onDelete}
                />
            </div>
            <Divider class='my-1.25!' />
            <div class='flex flex-wrap gap-1.25'>
                <Tag v-show={!filter?.mergeDate} type="info" size="small" class='px-1!'>
                    <Icon class='text-xs'><Calendar /></Icon>
                    <span>{cvt2LocaleDate(date)}</span>
                </Tag>
                <Tooltip
                    trigger="click"
                    v-slots={{
                        content: () => <CompositionTable formatter={formatter} data={getComposition(props.value, 'focus')} />,
                    }}
                >
                    <Tag type="primary" size="small" class='px-1!'>
                        <Icon class='text-xs'><QuartzWatch /></Icon>
                        <span>{fmtDur(focus, { format: filter?.timeFormat })}</span>
                    </Tag>
                </Tooltip>
                <Tooltip
                    trigger="click"
                    v-slots={{
                        content: () => <CompositionTable data={getComposition(props.value, 'time')} />,
                    }}
                >
                    <Tag type="warning" size="small" class='px-1!'>
                        <Icon class='text-xs'><Mouse /></Icon>
                        <span>{time}</span>
                    </Tag>
                </Tooltip>
            </div>
        </Card>
    )
}, { props: ['onDelete', 'value'] })
