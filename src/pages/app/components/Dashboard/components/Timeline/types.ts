import type { StatRange } from '@util/day'

export type TimelineData = {
    dateRange: StatRange
    activities: tt4b.timeline.Activity[]
    dayStart: number
}
