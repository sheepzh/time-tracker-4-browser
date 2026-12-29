/**
 * Copyright (c) 2023-present Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { t } from "@app/locale"
import { InfoFilled } from "@element-plus/icons-vue"
import { Flex } from '@pages/components'
import { Icon, Tooltip } from '@pages/ui'
import { ElForm, ElFormItem, ElRadio, ElRadioGroup } from "element-plus"
import { defineComponent } from "vue"

const ALL_RESOLUTIONS: tt4b.imported.ConflictResolution[] = ['overwrite', 'accumulate']

type Value = tt4b.imported.ConflictResolution | undefined

type Props = {
    modelValue: Value
    onChange: ArgCallback<Value>
}

const ResolutionRadio = defineComponent<Props>(props => {
    return () => (
        <ElForm>
            <ElFormItem
                required
                style={{ margin: 0, display: 'flex', gap: '28px' }}
                v-slots={{
                    label: () => (
                        <Flex align="center" gap={2}>
                            {t(msg => msg.dataManage.importOther.conflictType)}
                            <Tooltip content={t(msg => msg.dataManage.importOther.conflictTip)}>
                                <Icon>
                                    <InfoFilled />
                                </Icon>
                            </Tooltip>
                        </Flex>
                    ),
                    default: () => (
                        <ElRadioGroup
                            modelValue={props.modelValue}
                            onChange={val => props.onChange(val as Value)}
                        >
                            {ALL_RESOLUTIONS.map(resolution => (
                                <ElRadio value={resolution}>
                                    {t(msg => msg.dataManage.importOther[resolution])}
                                </ElRadio>
                            ))}
                        </ElRadioGroup>
                    ),
                }}
            />
        </ElForm >
    )
}, { props: ['modelValue', 'onChange'] })

export default ResolutionRadio