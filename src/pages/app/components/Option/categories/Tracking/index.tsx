/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { isAllowedFileSchemeAccess } from "@api/chrome/runtime"
import { sendMsg2Runtime } from '@api/sw/common'
import { OptionItem, OptionLines, OptionTag, OptionTooltip } from '@app/components/Option/components'
import type { CategoryInstance } from '@app/components/Option/types'
import { useOption } from "@app/components/Option/useOption"
import { locale, t, tWeekDays } from '@app/locale'
import { useDayOffset, useManualRequest, usePermissionCheck, useRequest } from '@hooks'
import { Tooltip } from '@pages/ui'
import { rotate } from "@util/array"
import { IS_FIREFOX, IS_MOBILE } from "@util/constant/environment"
import { DEFAULT_TRACKING } from "@util/constant/option"
import { MILL_PER_SECOND } from '@util/day'
import { ElMessage, ElMessageBox, ElSelect, ElSwitch, ElTimePicker } from "element-plus"
import { computed, defineComponent } from "vue"
import DataPassword from "./DataPassword"

const ALL_STORAGES: Record<tt4b.option.StorageType, string> = {
    classic: 'chrome.storage.local',
    indexed_db: 'IndexedDB',
}

type WeekStartPair = [tt4b.option.WeekStartOption, string]
const weekStartOptionPairs: WeekStartPair[] = [
    ['default', t(msg => msg.option.tracking.weekStartAsNormal)]
]
const allWeekDays: WeekStartPair[] = tWeekDays()
    .map((weekDay, idx) => [(idx + 1) as tt4b.option.WeekStartOption, weekDay])
locale !== 'zh_CN' && rotate(allWeekDays, 1)
allWeekDays.forEach(weekDayInfo => weekStartOptionPairs.push(weekDayInfo))

function copy(target: tt4b.option.TrackingOption, source: Readonly<tt4b.option.TrackingOption>) {
    target.countLocalFiles = source.countLocalFiles
    target.countTabGroup = source.countTabGroup
    target.weekStart = source.weekStart
    target.dayStart = source.dayStart
    target.autoPauseTracking = source.autoPauseTracking
    target.autoPauseInterval = source.autoPauseInterval
    target.storage = source.storage
    target.dataPassword = source.dataPassword
}

const _default = defineComponent((_props, ctx) => {
    const { refresh: onChange } = useDayOffset()
    const { option } = useOption<tt4b.option.TrackingOption>({ defaultValue: DEFAULT_TRACKING, copy, onChange })
    const { data: fileAccess } = useRequest(isAllowedFileSchemeAccess)
    const reset = () => {
        // Not to reset these fields
        const { autoPauseInterval, storage, dataPassword } = option
        copy(option, { ...DEFAULT_TRACKING, autoPauseInterval, storage, dataPassword })
    }
    ctx.expose({ reset } satisfies CategoryInstance)

    const { refresh: changeStorageType, loading: storageMigrating } = useManualRequest(
        type => sendMsg2Runtime('option.changeStorage', type),
        {
            loadingText: 'Data migrating...',
            onSuccess: (_1, _2, type) => option.storage = type,
        }
    )

    const handleChangeStorage = (type: tt4b.option.StorageType) => {
        const msg = t(msg => msg.option.tracking.storageConfirm, { type: ALL_STORAGES[type] })
        ElMessageBox.confirm(msg, { type: 'warning' })
            .then(() => changeStorageType(type))
            .catch(() => ElMessage.info('Cancelled by user'))
    }

    const interval = computed<number>({
        get: _oldValue => {
            const intervalNum = option.autoPauseInterval
            const now = new Date()
            now.setHours(0, 0, 0, 0)
            return now.getTime() + intervalNum * MILL_PER_SECOND
        },
        set: val => {
            const date = new Date(val)
            const interval = date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds()
            option.autoPauseInterval = Math.max(5, interval)
        },
    })

    const dayStart = computed<Date>({
        // Use fixed day to keep the wall clock away from any DST transition
        get: () => new Date(2000, 0, 1, 0, option.dayStart),
        set: val => option.dayStart = val.getHours() * 60 + val.getMinutes(),
    })

    const intervalFormat = computed(() => {
        const intervalNum = option.autoPauseInterval
        if (intervalNum >= 3600) return 'HH [hr] mm [min] ss [sec]'
        if (intervalNum >= 60) return 'mm [min] ss [sec]'
        return 'ss [sec]'
    })

    const { checkOrRequest: checkPerm } = usePermissionCheck('tabGroups')
    const handleTabGroupChange = async (val: boolean) => {
        if (val && !await checkPerm()) return
        option.countTabGroup = val
    }

    return () => <OptionLines>
        <OptionItem label="{input}">
            <DataPassword modelValue={option.dataPassword} onChange={val => option.dataPassword = val} />
        </OptionItem>
        {!IS_MOBILE && <>
            <OptionItem
                label={msg => msg.option.tracking.autoPauseTrack}
                defaultValue={DEFAULT_TRACKING.autoPauseTracking}
                v-slots={{
                    info: () => <OptionTooltip>{t(msg => msg.option.tracking.noActivityInfo)}</OptionTooltip>,
                    maxTime: () => <ElTimePicker
                        size="small"
                        clearable={false}
                        disabled={!option.autoPauseTracking}
                        format={intervalFormat.value}
                        modelValue={interval.value}
                        onUpdate:modelValue={val => interval.value = val}
                        style={{ width: '150px' }}
                    />,
                    default: () => <ElSwitch
                        modelValue={option.autoPauseTracking}
                        onChange={val => option.autoPauseTracking = Boolean(val)}
                    />
                }}
            />
            <OptionItem
                label={msg => msg.option.tracking.countLocalFiles}
                defaultValue={DEFAULT_TRACKING.countLocalFiles}
                v-slots={{
                    info: () => <OptionTooltip>{t(msg => msg.option.tracking.localFilesInfo)}</OptionTooltip>,
                    localFileTime: () => <OptionTag>{t(msg => msg.option.tracking.localFileTime)}</OptionTag>,
                    default: () => fileAccess.value || IS_FIREFOX
                        ? <ElSwitch modelValue={option.countLocalFiles} onChange={val => option.countLocalFiles = !!val} />
                        : <Tooltip
                            placement="top"
                            v-slots={{
                                content: () => t(msg => msg.option.tracking.fileAccessDisabled),
                                default: () => <ElSwitch modelValue={false} disabled />,
                            }}
                        />,
                }}
            />
            <OptionItem
                label={msg => msg.option.tracking.countTabGroup}
                defaultValue={DEFAULT_TRACKING.countTabGroup}
                v-slots={{
                    info: () => <OptionTooltip>{t(msg => msg.option.tracking.tabGroupInfo)}</OptionTooltip>,
                    default: () => <ElSwitch modelValue={option.countTabGroup} onChange={val => handleTabGroupChange(!!val)} />
                }}
            />
        </>}
        <OptionItem
            label={msg => msg.option.tracking.weekStart}
            defaultValue={msg => msg.option.tracking.weekStartAsNormal}
        >
            <ElSelect
                modelValue={option.weekStart}
                size="small"
                style={{ width: '120px' }}
                onChange={(val: tt4b.option.WeekStartOption) => option.weekStart = val}
                options={weekStartOptionPairs.map(([value, label]) => ({ value, label }))}
            />
        </OptionItem>
        <OptionItem label={msg => msg.option.tracking.dayStart} defaultValue={DEFAULT_TRACKING.dayStart}>
            <ElTimePicker
                size='small'
                clearable={false}
                format='HH:mm'
                modelValue={dayStart.value}
                onUpdate:modelValue={val => dayStart.value = val}
                style={{ width: '120px' }}
            />
        </OptionItem>
        <OptionItem label={msg => msg.option.tracking.storage}>
            <ElSelect
                modelValue={option.storage}
                size="small"
                loading={storageMigrating.value}
                style={{ width: '160px' }}
                onChange={val => handleChangeStorage(val)}
                options={Object.entries(ALL_STORAGES).map(([value, label]) => ({ value, label }))}
            />
        </OptionItem>
    </OptionLines>
})

export default _default