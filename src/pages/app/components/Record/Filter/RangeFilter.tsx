import { t } from '@app/locale'
import { useShadow } from '@hooks'
import { Flex } from '@pages/components'
import { MILL_PER_HOUR, MILL_PER_MINUTE } from '@util/day'
import { DURATION_CONFIG, type DurationUnit } from '@util/duration'
import { ElButton, ElForm, ElFormItem, ElInput, ElSelect } from 'element-plus'
import { type CSSProperties, defineComponent, type FunctionalComponent, ref, watch } from 'vue'
import { useRecord } from '../context'

type Value = Tuple<number | undefined, 2>

const PRECISIONS: Record<DurationUnit, number> = {
    h: 2,
    m: 1,
    s: 0,
}

const mill2Str = (unit: DurationUnit, mill: number | undefined): string => {
    if (mill === undefined) return ''
    const precision = PRECISIONS[unit]
    return String(Number((mill / DURATION_CONFIG[unit].cvt2Mill).toFixed(precision)))
}

const cleanInput = (val: string, precision: number = 0): string => {
    let cleaned = val.replace(/[^\d.]/g, '')

    const firstDotIdx = cleaned.indexOf('.')
    if (firstDotIdx === -1) return cleaned

    const intPart = cleaned.slice(0, firstDotIdx)
    if (precision <= 0) return intPart

    const decPart = cleaned.slice(firstDotIdx + 1).replace(/\./g, '').slice(0, precision)

    return intPart + '.' + decPart
}

const str2Int = (str: string): number | undefined => {
    if (!str) return undefined
    const num = parseInt(str)
    return isNaN(num) || !isFinite(num) ? undefined : num
}

type Initial = {
    start: string
    end: string
    unit: DurationUnit
}

const parseInitial = (defaultValue?: Value): Initial => {
    const [start, end] = defaultValue ?? []
    if ((start ?? end) === undefined) return { start: '', end: '', unit: 'm' }
    const min = Math.min(start ?? Infinity, end ?? Infinity)
    let unit: DurationUnit = 's'
    if (min >= MILL_PER_HOUR) unit = 'h'
    else if (min >= MILL_PER_MINUTE) unit = 'm'
    return { start: mill2Str(unit, start), end: mill2Str(unit, end), unit }
}

const INPUT_STYLE: CSSProperties = { width: '70px' }
type FocusRangeInputInstance = { clear: NoArgCallback }

const FocusRangeInput = defineComponent<ModelValue<Value | undefined>>((props, { expose }) => {
    const initial = parseInitial(props.modelValue)
    const start = ref<string>(initial.start)
    const end = ref<string>(initial.end)
    const unit = ref<DurationUnit>(initial.unit)

    const clear = () => {
        start.value = ''
        end.value = ''
    }
    expose({ clear } satisfies FocusRangeInputInstance)

    watch([start, end, unit], () => {
        let s = start.value ? Number(start.value) : undefined
        let e = end.value ? Number(end.value) : undefined
        if (s !== undefined && (!isFinite(s) || isNaN(s))) return
        if (e !== undefined && (!isFinite(e) || isNaN(e))) return

        const multiplier = DURATION_CONFIG[unit.value].cvt2Mill
        // Round to integers
        s !== undefined && (s = Math.round(s * multiplier))
        e !== undefined && (e = Math.round(e * multiplier))
        props.onChange?.([s, e])
    })

    return () => <>
        <ElInput
            size='small'
            modelValue={start.value}
            onInput={v => start.value = cleanInput(v, PRECISIONS[unit.value])}
            style={INPUT_STYLE}
            placeholder='0'
        />
        &ensp;-&ensp;
        <ElInput
            size='small'
            modelValue={end.value}
            onInput={v => end.value = cleanInput(v, PRECISIONS[unit.value])}
            style={INPUT_STYLE}
            placeholder='∞'
        />
        &ensp;
        <ElSelect
            size='small'
            options={Object.entries(DURATION_CONFIG).map(([value, { unit: label }]) => ({ label, value }))}
            modelValue={unit.value}
            onChange={v => unit.value = v}
            style={{ width: '60px' }}
        />
    </>
}, { props: ['modelValue', 'onChange'] })

const TimeRangeInput: FunctionalComponent<ModelValue<Value | undefined>> = ({ modelValue, onChange }) => <>
    <ElInput
        size='small'
        modelValue={modelValue?.[0]}
        onInput={v => onChange?.([str2Int(cleanInput(v)), modelValue?.[1]])}
        style={INPUT_STYLE}
        placeholder='0'
    />
    &ensp;-&ensp;
    <ElInput
        size='small'
        modelValue={modelValue?.[1]}
        onInput={v => onChange?.([modelValue?.[0], str2Int(cleanInput(v))])}
        style={INPUT_STYLE}
        placeholder='∞'
    />
</>

const RangeFilter = defineComponent<{ onClose?: NoArgCallback }>(props => {
    const { filter } = useRecord()
    const [time, setTime, resetTime] = useShadow(() => filter.timeRange)
    const [focus, setFocus, resetFocus] = useShadow(() => filter.focusRange)

    const focusInput = ref<FocusRangeInputInstance>()

    const onClear = () => {
        setFocus([undefined, undefined])
        setTime([undefined, undefined])
        focusInput.value?.clear()
    }

    const onConfirm = () => {
        filter.timeRange = time.value
        filter.focusRange = focus.value
        props.onClose?.()
    }

    const onCancel = () => {
        resetFocus()
        resetTime()
        props.onClose?.()
    }

    return () => (
        <Flex column gap={10}>
            <ElForm labelWidth={80} labelPosition='left' size='small'>
                <ElFormItem label={t(msg => msg.item.focus)}>
                    <FocusRangeInput ref={focusInput} modelValue={focus.value} onChange={setFocus} />
                </ElFormItem>
                <ElFormItem label={t(msg => msg.item.time)}>
                    <TimeRangeInput modelValue={time.value} onChange={setTime} />
                </ElFormItem>
            </ElForm>
            <Flex justify='end'>
                <ElButton text size='small' onClick={onCancel}>
                    {t(msg => msg.button.cancel)}
                </ElButton>
                <ElButton size='small' type='info' onClick={onClear}>
                    {t(msg => msg.button.clear)}
                </ElButton>
                <ElButton size='small' type='primary' onClick={onConfirm}>
                    {t(msg => msg.button.confirm)}
                </ElButton>
            </Flex>
        </Flex>
    )
}, { props: ['onClose'] })

export default RangeFilter