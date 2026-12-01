import { getOption, getWeekStartDay } from '@api/sw/option'
import { locale } from '@i18n'
import { StatDay } from '@util/day'
import { ref, type Ref } from 'vue'
import { useProvide, useProvider } from './useProvider'
import { useRequest } from './useRequest'

const NAMESPACE = "day_offset_provider"

type Context = {
    weekStart: Ref<tt4b.WeekStart>
    today: Ref<StatDay>
    refresh: NoArgCallback
}

export const initDayOffset = () => {
    const { data: weekStart, refresh: refreshWs } = useRequest(getWeekStartDay, {
        defaultValue: locale === "zh_CN" ? (1 as const) : (7 as const),
    })
    const today = ref(StatDay.today(0))
    let timer: ReturnType<typeof setTimeout> | undefined
    const { refresh: refreshDs } = useRequest(() => getOption().then(o => o.dayStart), {
        onSuccess: dayStart => {
            const curr = StatDay.today(dayStart)
            today.value = curr
            const delay = curr.next().startTime(dayStart) - Date.now() + 1
            timer && clearTimeout(timer)
            timer = setTimeout(refreshDs, Math.max(1, delay))
        }
    })
    const refresh = () => {
        refreshWs()
        refreshDs()
    }
    useProvide<Context>(NAMESPACE, { weekStart, today, refresh })
    return today
}

export const useDayOffset = () => useProvider<Context, "weekStart" | "today" | "refresh">(NAMESPACE, "weekStart", "today", "refresh")