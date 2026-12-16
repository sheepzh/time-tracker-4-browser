import { css } from '@emotion/css'
import { Box, Flex } from '@pages/components'
import { Icon } from '@pages/ui'
import { ElRadioButton, ElRadioGroup, useNamespace } from 'element-plus'
import { h, type Component, type FunctionalComponent } from "vue"
import { RemoteIcon } from '../common/RemoteIcon'

export const ChartTitle: FunctionalComponent<{ text?: string, remote?: boolean }> = ({ text, remote }, { slots }) => (
    <Box fontSize={15} fontWeight={700} color='text-primary'>
        {slots.default?.() ?? (
            <Flex as='span' align='center' gap={3}>
                {text ?? '-'}
                <RemoteIcon visible={remote} />
            </Flex>
        )}
    </Box>
)

type Option = {
    value: string
    icon?: Component
    label?: string
}

type Props = ModelValue<string> & {
    options: Option[]
}

const useRadioStyle = () => {
    const ns = useNamespace('radio')
    const inner = `.${ns.be('button', 'inner')}`
    const idleButton = `.${ns.b('button')}:not(.${ns.is('active')})`
    const selectedColor = '--echarts-series-color-1'

    return css`
        &&& {
            display: inline-flex;
            align-items: center;
            padding: 2px;
            border-radius: 7px;
            background-color: var(--el-fill-color-light);
        }
        &&& .${ns.b('button')} {
            --el-radio-button-checked-bg-color: var(${selectedColor});
            --el-radio-button-checked-border-color: var(${selectedColor});
        }

        &&& ${inner}{
            padding: 4px 6px;
            font-size: 12px;
            line-height: 14px;
            border: none;
            outline: none;
            border-radius: 5px;
            background-color: transparent;
            box-shadow: none !important;
        }

        &&& ${idleButton} ${inner}:hover {
            color: var(${selectedColor});
        }
    `
}

const RADIO_CLS = useRadioStyle()

export const TitleRadio: FunctionalComponent<Props> = ({ modelValue, onChange, options }) => (
    <ElRadioGroup
        class={RADIO_CLS}
        modelValue={modelValue}
        onChange={val => onChange?.(String(val))}
    >
        {options.map(({ value, icon, label }) => (
            <ElRadioButton value={value}>
                <div class='flex gap-0.5'>
                    {!!icon && <Icon class='text-sm'>{h(icon)}</Icon>}
                    {!!label && <span>{label}</span>}
                </div>
            </ElRadioButton>
        ))}
    </ElRadioGroup>
)