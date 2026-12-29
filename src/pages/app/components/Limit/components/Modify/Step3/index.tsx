/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { useDialogSop } from '@app/components/common/DialogSop/context'
import type { ModifyForm } from '@app/components/Limit/types'
import { t } from '@app/locale'
import { InfoFilled } from '@element-plus/icons-vue'
import { useXsState } from '@hooks'
import { Flex, TimeInput } from '@pages/components'
import { ElForm, ElFormItem, ElIcon, ElInputNumber, ElSwitch, ElTooltip } from "element-plus"
import { defineComponent } from "vue"
import PeriodInput from "./PeriodInput"

const MAX_HOUR_WEEKLY = 7 * 24
const UNLIMITED = t(msg => msg.limit.item.unlimited)

const _default = defineComponent(() => {
    const { form: data } = useDialogSop<ModifyForm>()
    const isXs = useXsState()

    return () => (
        <Flex justify="center">
            <ElForm labelWidth={150} labelPosition='left'>
                <ElFormItem label={t(msg => msg.shared.limit.daily)}>
                    <Flex gap={10} column={isXs.value}>
                        <TimeInput placeholder={UNLIMITED} modelValue={data.time ?? 0} onChange={v => data.time = v} />
                        {!isXs.value && t(msg => msg.limit.item.or)}
                        <ElInputNumber
                            min={0}
                            step={10}
                            modelValue={data.count}
                            onChange={v => data.count = v ?? 0}
                            size={isXs.value ? 'small' : undefined}
                            v-slots={{ suffix: () => t(msg => msg.shared.limit.visits, { n: '' }).trim() }}
                        />
                    </Flex>
                </ElFormItem>
                <ElFormItem label={t(msg => msg.shared.limit.weekly)}>
                    <Flex gap={10} column={isXs.value}>
                        <TimeInput
                            placeholder={UNLIMITED}
                            modelValue={data.weekly ?? 0}
                            onChange={v => data.weekly = v}
                            hourMax={MAX_HOUR_WEEKLY}
                        />
                        {!isXs.value && t(msg => msg.limit.item.or)}
                        <ElInputNumber
                            min={0}
                            step={10}
                            modelValue={data.weeklyCount}
                            onChange={v => data.weeklyCount = v ?? 0}
                            size={isXs.value ? 'small' : undefined}
                            v-slots={{ suffix: () => t(msg => msg.shared.limit.visits, { n: '' }).trim() }}
                        />
                    </Flex>
                </ElFormItem>
                <ElFormItem label={t(msg => msg.limit.item.visitTime)}>
                    <TimeInput
                        placeholder={UNLIMITED}
                        modelValue={data.visitTime ?? 0}
                        onChange={v => data.visitTime = v}
                    />
                </ElFormItem>
                <ElFormItem label={t(msg => msg.shared.limit.period)}>
                    <PeriodInput modelValue={data.periods ?? []} onChange={v => data.periods = v} />
                </ElFormItem>
                <ElFormItem
                    v-slots={{
                        label: () => (
                            <Flex align="center" gap={4}>
                                <span>{t(msg => msg.limit.item.mediaOnly)}</span>
                                <ElTooltip content={t(msg => msg.limit.item.mediaOnlyInfo)} placement="top">
                                    <ElIcon><InfoFilled /></ElIcon>
                                </ElTooltip>
                            </Flex>
                        ),
                    }}
                >
                    <ElSwitch modelValue={!!data.mediaOnly} onChange={v => data.mediaOnly = !!v} />
                </ElFormItem>
            </ElForm>
        </Flex>
    )
})

export default _default