import { listSiteStats } from '@api/sw/stat'
import { useDayOffset, useRequest, useShadow } from '@hooks'
import { Day } from '@util/day'
import { computed } from 'vue'

export const useDatePicker = () => {
    const { today } = useDayOffset()
    const [date, setDate] = useShadow(() => today.value.toLabel())
    const day = computed(() => Day.ofLabel(date.value))

    const { data: dataDates, refresh: refreshDates } = useRequest(async (dateInMonth: Date) => {
        const day = Day.ofLabel(dateInMonth)
        const month = day.toMonth()
        const start = month.firstDay().addDays(-14).toString()
        const end = month.lastDay().addDays(14).toString()

        const stats = await listSiteStats({ date: [start, end], remote: false })
        const dateSet = new Set<string>()
        stats.forEach(({ date }) => date && dateSet.add(date))
        return Array.from(dateSet)
    }, { defaultValue: [], defaultParam: [new Date()] })

    const onPanelChange = (val: Date | Date[], mode: 'year' | 'month') => {
        if (mode !== 'month') return
        const date = Array.isArray(val) ? val[0] : val
        if (!date) return
        refreshDates(date)
    }

    return { dataDates, date, day, setDate, onPanelChange }
}