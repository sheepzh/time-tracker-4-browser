import { t as t_, tN as tN_, type I18nKey } from '@i18n'
import uiMessages, { type UiMessage } from '@i18n/message/common/ui'

export const t = (key: I18nKey<UiMessage>, param?: Record<string, any>) => t_(uiMessages, { key, param })

export const tN = (key: I18nKey<UiMessage>, param?: Record<string, any>) => tN_(uiMessages, { key, param })