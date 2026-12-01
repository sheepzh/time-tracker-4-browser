import { durFmt } from '@i18n'
import { MILL_PER_HOUR, MILL_PER_MINUTE, MILL_PER_SECOND } from './day'

export type DurationUnit = 'h' | 'm' | 's'

const buildDurConfig = (): Record<DurationUnit, { unit: string, cvt2Mill: number }> => {
    const config: Record<DurationUnit, { unit: string, cvt2Mill: number }> = {
        h: { unit: 'h', cvt2Mill: MILL_PER_HOUR },
        m: { unit: 'm', cvt2Mill: MILL_PER_MINUTE },
        s: { unit: 's', cvt2Mill: MILL_PER_SECOND },
    }
    const fmt = durFmt()
    const parts = fmt.formatToParts({ hours: 1, minutes: 1, seconds: 1 })
    parts.forEach(({ value, unit }) => {
        if (unit === 'hour') config.h.unit = value
        else if (unit === 'minute') config.m.unit = value
        else if (unit === 'second') config.s.unit = value
    })
    return config
}

export const DURATION_CONFIG = buildDurConfig()