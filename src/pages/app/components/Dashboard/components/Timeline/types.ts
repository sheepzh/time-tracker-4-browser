import type { DayRange } from '@util/day'

export type TimelineData = {
    dateRange: DayRange
    activities: tt4b.timeline.Activity[]
    dayStart: number
}
