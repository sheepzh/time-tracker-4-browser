import { Icon, RadioButton, RadioGroup, Tooltip } from '@pages/ui'
import { type Component, type FunctionalComponent, h } from 'vue'

type IconRadioOption = {
    value: string
    icon: Component
    tooltip?: string
}

type Props = ModelValue<string> & {
    options: IconRadioOption[]
}

const IconRadioGroup: FunctionalComponent<Props> = ({ modelValue, onChange, options }) => (
    <RadioGroup modelValue={modelValue} onChange={val => onChange?.(String(val))}>
        {options.map(({ value, icon, tooltip }) => {
            const iconComp = <Icon class='text-sm'>{h(icon)}</Icon>
            return (
                <RadioButton value={value}>
                    {tooltip ? <Tooltip content={tooltip}>{iconComp}</Tooltip> : iconComp}
                </RadioButton>
            )
        })}
    </RadioGroup >
)
IconRadioGroup.displayName = 'IconRadioGroup'

export default IconRadioGroup