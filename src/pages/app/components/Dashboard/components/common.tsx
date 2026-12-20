import { RemoteIcon } from '@app/components/common/RemoteIcon'
import { Card, Icon, RadioButton, RadioGroup, type AttrProps } from '@pages/ui'
import { h, type Component, type FunctionalComponent } from 'vue'

export const DashboardCard: FunctionalComponent<AttrProps> = (_, { slots, attrs }) => (
    <Card
        class={attrs.class}
        bodyClass='overflow-hidden contain-inline-size'
        v-slots={slots}
    />
)
DashboardCard.displayName = 'DashboardCard'

export const ChartTitle: FunctionalComponent<{ text?: string, remote?: boolean }> = ({ text, remote }, { slots }) => (
    <div class='text-base font-bold text-fg'>
        {slots.default?.() ?? (
            <span class='flex items-center gap-1'>
                {text ?? '-'}
                <RemoteIcon visible={remote} />
            </span>
        )}
    </div>
)
ChartTitle.props = ['text', 'remote']

type Option = {
    value: string
    icon?: Component
    label?: string
}

type Props = ModelValue<string> & {
    options: Option[]
}

export const TitleRadio: FunctionalComponent<Props> = ({ modelValue, onChange, options }) => (
    <RadioGroup
        size='small'
        class='[--ui-primary:var(--echarts-series-color-1)]'
        modelValue={modelValue}
        onChange={val => onChange?.(val)}
    >
        {options.map(({ value, icon, label }) => (
            <RadioButton value={value}>
                <div class='flex gap-0.5'>
                    {!!icon && <Icon class='text-sm'>{h(icon)}</Icon>}
                    {!!label && <span>{label}</span>}
                </div>
            </RadioButton>
        ))}
    </RadioGroup>
)
// TitleRadio.props = ['modelValue', 'onChange', 'options']