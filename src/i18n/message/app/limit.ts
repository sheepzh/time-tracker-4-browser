/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import resource from './limit-resource.json'

export type LimitMessage = {
    onlyEffective: string
    wildcardTip: string
    emptyTips: string
    step: {
        base: string
        url: string
        rule: string
    }
    item: {
        name: string
        condition: string
        weekStartInfo: string
        visitTime: string
        enabled: string
        locked: string
        effectiveDay: string
        delayCount: string
        detail: string
        or: string
        notEffective: string
        unlimited: string
        mediaOnly: string
        mediaOnlyInfo: string
    }
    button: {
        test: string
    }
    message: {
        noUrl: string
        noRule: string
        deleteConfirm: string
        lockConfirm: string
        inputTestUrl: string
        noRuleMatched: string
        rulesMatched: string
        timeout: string
    }
    verification: {
        inputTip: string
        inputTip2: string
        pswInputTip: string
        strictTip: string
        incorrectAnswer: string
        twoFaInputTip: string
        incorrect2fa: string
        pi: string
        confession: string
    }
    reminder: string
    thisSession: string
}

const _default: Messages<LimitMessage> = resource

export default _default
