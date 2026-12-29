import { OptionItem, OptionLines } from '@app/components/Option/components'
import type { CategoryInstance } from '@app/components/Option/types'
import { t, tWeekDays } from '@app/locale'
import { QuestionFilled } from '@element-plus/icons-vue'
import { Input, Link, Message, Select, Tooltip } from '@pages/ui'
import { ElTimePicker } from 'element-plus'
import { computed, defineComponent, type StyleValue } from 'vue'
import Footer from './Footer'
import { useNotification } from './useNotification'
import usePermission from './usePermission'

const CYCLE_LABELS: Record<tt4b.notification.Cycle, string> = {
    none: t(msg => msg.option.off),
    daily: t(msg => msg.option.notification.cycle.daily),
    weekly: t(msg => msg.option.notification.cycle.weekly),
}

const METHOD_LABELS: Record<tt4b.notification.Method, string> = {
    browser: t(msg => msg.option.notification.method.browser),
    callback: t(msg => msg.option.notification.method.callback.label),
}

const ALL_WEEKDAYS = tWeekDays()

const PADDING: StyleValue = { paddingInlineStart: '2px' }

const Notification = defineComponent((_, ctx) => {
    const { option, weekday, datetime, reset } = useNotification()
    const isNotNone = computed(() => option.notificationCycle !== 'none')

    const { checkRequest } = usePermission()

    const onCycleChange = async (val: tt4b.notification.Cycle) => {
        if (val === 'none') {
            option.notificationCycle = val
            return
        }
        const result = await checkRequest(option.notificationMethod)
        result ? option.notificationCycle = val : Message.info('Denied by user')
    }

    const onMethodChange = async (val: tt4b.notification.Method) => {
        const result = await checkRequest(val)
        result ? option.notificationMethod = val : Message.info('Denied by user')
    }

    ctx.expose({ reset } satisfies CategoryInstance)

    return () => (
        <OptionLines>
            <OptionItem label={msg => msg.option.notification.cycle.label} defaultValue={msg => msg.option.off}>
                <Select
                    modelValue={option.notificationCycle}
                    size="small"
                    class='w-30!'
                    style={{ width: "120px" } satisfies StyleValue}
                    onChange={val => onCycleChange(val as tt4b.notification.Cycle)}
                    options={Object.entries(CYCLE_LABELS).map(([value, label]) => ({ value: value as tt4b.notification.Cycle, label }))}
                />
                {option.notificationCycle === 'weekly' && <>
                    <Select
                        modelValue={weekday.value}
                        size="small"
                        class='min-w-18! w-18!'
                        style={{ minWidth: "70px", width: "70px", ...PADDING } satisfies StyleValue}
                        onChange={val => weekday.value = val as number}
                        options={ALL_WEEKDAYS.map((label, idx) => ({ value: idx, label }))}
                    />
                    <span style={PADDING}>-</span>
                </>}
                {(option.notificationCycle === 'daily' || option.notificationCycle === 'weekly') && (
                    <ElTimePicker
                        modelValue={datetime.value}
                        size="small"
                        style={{ width: "80px", ...PADDING } satisfies StyleValue}
                        onUpdate:modelValue={val => datetime.value = val as Date}
                        format="HH:mm"
                        clearable={false}
                    />
                )}
            </OptionItem>
            <OptionItem v-show={isNotNone.value} label={msg => msg.option.notification.method.label}>
                <Select
                    modelValue={option.notificationMethod}
                    size="small"
                    class='w-40!'
                    onChange={val => onMethodChange(val as tt4b.notification.Method)}
                    options={Object.entries(METHOD_LABELS).map(([value, label]) => ({ value: value as tt4b.notification.Method, label }))}
                />
            </OptionItem>
            {isNotNone.value && option.notificationMethod === 'callback' && (
                <>
                    <OptionItem label={msg => msg.option.notification.method.callback.url} required>
                        <Input
                            modelValue={option.notificationEndpoint || ''}
                            size="small"
                            class='w-100'
                            onChange={val => option.notificationEndpoint = val}
                            placeholder="https://example.com/notification"
                        />
                        <Tooltip content='Document' placement='top'>
                            <Link
                                target='_blank' underline='never'
                                href="https://github.com/sheepzh/time-tracker-4-browser/blob/main/examples/notification/README.md"
                                icon={QuestionFilled}
                            />
                        </Tooltip>
                    </OptionItem>
                    <OptionItem label="Security Token {input}">
                        <Input
                            modelValue={option.notificationAuthToken || ''}
                            size="small"
                            password
                            showPassword={true}
                            class='w-75'
                            onChange={val => option.notificationAuthToken = val}
                            placeholder="Optional"
                        />
                    </OptionItem>
                </>
            )
            }
            {isNotNone.value && <Footer />}
        </OptionLines >
    )
})

export default Notification
