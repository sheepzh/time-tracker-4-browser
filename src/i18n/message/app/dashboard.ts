/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import resource from './dashboard-resource.json'

export type DashboardMessage = {
    heatMap: {
        title0: string
        title1: string
    },
    topK: {
        title: string
        other: string
    }
    indicator: {
        totalBrowsing: string
        busiestDay: string
        dailyAverage: string
        siteVisited: string
        pageVisits: string
        mostActive: string
    }
    browsing: {
        title: string
        weekdays: string
        weekends: string
        averageDaily: string
        averageWeekly: string
    }
    timeline: {
        title: string
        busyScore: string
        busyScoreDesc: string
        focusScore: string
        focusScoreDesc: string
    }
}

const _default: Messages<DashboardMessage> = resource

export default _default
