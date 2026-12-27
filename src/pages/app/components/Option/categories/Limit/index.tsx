/**
 * Copyright (c) 2023 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { OptionItem, OptionLines } from '@app/components/Option/components'
import type { CategoryInstance } from '@app/components/Option/types'
import { useOption } from "@app/components/Option/useOption"
import { usePswEdit } from "@app/components/Option/usePswEdit"
import { locale, t } from '@app/locale'
import { Edit } from "@element-plus/icons-vue"
import { css } from '@emotion/css'
import { Button, Input, Message, Select } from '@pages/ui'
import { processVerification } from '@pages/util/limit'
import { DEFAULT_LIMIT } from "@util/constant/option"
import { ElInputNumber, ElMessageBox, ElSwitch, useNamespace } from "element-plus"
import { defineComponent, FunctionalComponent, type StyleValue } from "vue"
import { use2faSetup } from './use2faSetup'
import { useVerify } from "./useVerify"

const useLevelSelectStyle = () => {
    const selectNs = useNamespace('select')
    const localWidth: Partial<Record<tt4b.Locale, number>> = {
        en: 330,
        uk: 330,
        zh_CN: 210,
        zh_TW: 210,
    }
    const width = localWidth[locale] ?? 370

    const cls = css`
        & .${selectNs.e('wrapper')} {
            width: 100% !important;
        }
    `

    return { width, cls }
}

const ALL_LEVEL: tt4b.limit.RestrictionLevel[] = [
    'nothing',
    'verification',
    'password',
    '2fa',
    'strict',
]

const ALL_DIFF: tt4b.limit.VerificationDifficulty[] = [
    'easy',
    'hard',
    'disgusting',
]

function copy(target: tt4b.option.LimitOption, source: Readonly<tt4b.option.LimitOption>) {
    target.limitPrompt = source.limitPrompt
    target.limitLevel = source.limitLevel
    target.limitPassword = source.limitPassword
    target.limitVerifyDifficulty = source.limitVerifyDifficulty
    target.limitReminder = source.limitReminder
    target.limitReminderDuration = source.limitReminderDuration
    target.limitDelayDuration = source.limitDelayDuration
    target.limitCountdown = source.limitCountdown
}

function reset(target: tt4b.option.LimitOption) {
    const defaultValue: MakeOptional<
        tt4b.option.LimitOption, 'limitPassword' | 'limitVerifyDifficulty' | 'limitReminderDuration'
    > = structuredClone(DEFAULT_LIMIT)
    // Not to reset limitPassword
    delete defaultValue.limitPassword
    // Not to reset difficulty
    delete defaultValue.limitVerifyDifficulty
    // Not to reset notification duration
    delete defaultValue.limitReminderDuration
    Object.entries(defaultValue).forEach(([key, val]) => (target as any)[key] = val)
}

const confirm4Strict = async (): Promise<void> => {
    const title = t(msg => msg.option.limit.level.strictTitle)
    const content = t(msg => msg.option.limit.level.strictContent)
    await ElMessageBox.confirm(content, title, {
        type: "warning",
        confirmButtonText: t(msg => msg.button.confirm),
        cancelButtonText: t(msg => msg.button.cancel),
    })
}

const TestButton: FunctionalComponent<{ onClick: NoArgCallback }> = props => (
    <Button size="small" class='h-7 ms-1' onClick={props.onClick}>
        {t(msg => msg.button.test)}
    </Button>
)

const _default = defineComponent((_, ctx) => {
    const { option } = useOption<tt4b.option.LimitOption>({ defaultValue: DEFAULT_LIMIT, copy })
    const { verified, verify } = useVerify(option, true)
    const editPsw = usePswEdit()
    const { setup2fa } = use2faSetup()

    ctx.expose({
        reset: () => verify().then(() => reset(option)).catch(() => { })
    } satisfies CategoryInstance)

    const handleLevelChange = (val: tt4b.limit.RestrictionLevel) => {
        verify().then(async () => {
            if (val === "strict") {
                await confirm4Strict()
            } else if (val === '2fa') {
                await setup2fa()
            } else if (val === "password") {
                const psw = await editPsw()
                if (!psw) return
                option.limitPassword = psw
            }
            option.limitLevel = val
        }).catch(e => console.warn("Failed to verify", e))
    }

    const handlePswEdit = async () => {
        verify().then(async () => {
            const psw = await editPsw()
            if (!psw) return
            option.limitPassword = psw
            Message.success(t(msg => msg.operation.successMsg))
        }).catch(e => console.warn("Failed to verify", e))
    }

    const handleDurationChange = (val: number | undefined) => {
        if (typeof val !== "number") return
        verify()
            .then(() => option.limitDelayDuration = val)
            .catch(e => console.warn("Failed to verify", e))
    }

    const handleTest = () => processVerification(option).then(() => Message.success('Valid!')).catch(console.warn)

    const levelSelectStyle = useLevelSelectStyle()

    return () => <OptionLines>
        <OptionItem
            label={msg => msg.option.limit.unblockDuration}
            defaultValue={DEFAULT_LIMIT.limitDelayDuration}
        >
            <ElInputNumber
                modelValue={option.limitDelayDuration}
                size="small" min={1} max={20}
                style={{ width: "80px" } satisfies StyleValue}
                onChange={handleDurationChange}
            />
        </OptionItem>
        <OptionItem
            label={msg => msg.option.limit.countdown}
            defaultValue={DEFAULT_LIMIT.limitCountdown}
        >
            <ElSwitch
                modelValue={option.limitCountdown}
                onChange={val => option.limitCountdown = !!val}
            />
        </OptionItem>
        <OptionItem
            label={msg => msg.option.limit.reminder}
            defaultValue={DEFAULT_LIMIT.limitReminder}
            v-slots={{
                default: () => (
                    <ElSwitch
                        modelValue={option.limitReminder}
                        onChange={val => option.limitReminder = !!val}
                    />
                ),
                minInput: () => (
                    <ElInputNumber
                        disabled={!option.limitReminder}
                        modelValue={option.limitReminderDuration}
                        onChange={val => val && (option.limitReminderDuration = val)}
                        min={1} max={20} size="small"
                        style={{ width: "80px" } satisfies StyleValue}
                    />
                ),
            }}
        />
        <OptionItem
            label={msg => msg.option.limit.level.label}
            defaultValue={t(msg => msg.option.limit.level[DEFAULT_LIMIT.limitLevel])}
        >
            <Select
                modelValue={option.limitLevel}
                size="small"
                class={levelSelectStyle.cls}
                style={{ width: `${levelSelectStyle.width}px` }}
                onChange={val => handleLevelChange(val as tt4b.limit.RestrictionLevel)}
                options={ALL_LEVEL.map(value => ({ value, label: t(msg => msg.option.limit.level[value]) }))}
            />
            {option.limitLevel === '2fa' && <TestButton onClick={handleTest} />}
        </OptionItem>
        <OptionItem
            v-show={option.limitLevel === "password"}
            label={msg => msg.option.limit.level.passwordLabel}
        >
            <Input
                modelValue={option.limitPassword}
                size="small"
                password
                showPassword={verified.value}
                class='w-75'
                v-slots={{
                    suffix: () => <Button icon={Edit} onClick={handlePswEdit} />,
                }}
            />
        </OptionItem>
        <OptionItem
            v-show={option.limitLevel === "verification"}
            label={msg => msg.option.limit.level.verificationLabel}
            defaultValue={t(msg => (msg.option.limit.level as any)[DEFAULT_LIMIT.limitVerifyDifficulty])}
        >
            <Select
                modelValue={option.limitVerifyDifficulty}
                size="small"
                onChange={val => verify()
                    .then(() => option.limitVerifyDifficulty = val as tt4b.limit.VerificationDifficulty)
                    .catch(console.warn)
                }
                options={ALL_DIFF.map(value => ({ value, label: t(msg => msg.option.limit.level.verificationDifficulty[value]) }))}
            />
            <TestButton onClick={handleTest} />
        </OptionItem>
        <OptionItem label={msg => msg.option.limit.prompt}>
            <Input
                modelValue={option.limitPrompt}
                size="small"
                onChange={val => option.limitPrompt = val}
                placeholder={t(msg => msg.limitModal.defaultPrompt)}
                class='w-70'
            />
        </OptionItem>
    </OptionLines>
})

export default _default