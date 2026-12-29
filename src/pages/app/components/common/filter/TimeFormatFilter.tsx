/**
 * Copyright (c) 2024 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { t } from "@app/locale"
import { Select } from '@pages/ui'
import { isTimeFormat } from '@util/guard'
import type { FunctionalComponent } from "vue"

const OPTIONS: Record<tt4b.ui.TimeFormat, string> = {
    default: t(msg => msg.timeFormat.default),
    second: t(msg => msg.timeFormat.second),
    minute: t(msg => msg.timeFormat.minute),
    hour: t(msg => msg.timeFormat.hour)
}

export const TimeFormatFilter: FunctionalComponent<ModelValue<tt4b.ui.TimeFormat>> = props => (
    <Select
        class='w-40'
        modelValue={props.modelValue}
        options={OPTIONS}
        onChange={val => isTimeFormat(val) && props.onChange?.(val)}
    />
)
TimeFormatFilter.props = ['modelValue', 'onChange']