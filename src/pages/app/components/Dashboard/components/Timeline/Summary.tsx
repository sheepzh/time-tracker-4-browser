import { t } from '@app/locale'
import { InfoFilled, StarFilled } from '@element-plus/icons-vue'
import { Icon, Tooltip, Typo } from '@pages/ui'
import { groupBy } from '@util/array'
import { MILL_PER_HOUR, MILL_PER_MINUTE } from '@util/day'
import { clamp } from '@util/number'
import type { FunctionalComponent } from 'vue'
import type { TimelineData } from './types'

const MAX_SCORE = 5

const defaultResult = (): { busy: number, focus: number } => ({
    busy: 1,
    focus: 1,
})

const computeSessionScore = (activities: tt4b.timeline.Activity[], hourCount: number) => {
    let continuousSessions = 0
    let currentSession: tt4b.timeline.Activity[] = []

    activities.sort((a, b) => a.start - b.start).forEach(current => {
        const prev = currentSession[currentSession.length - 1]
        if (!prev) {
            currentSession.push(current)
            return
        }

        const gap = current.start - (prev.start + prev.duration)

        if (gap <= MILL_PER_MINUTE * 3) {
            currentSession.push(current)
        } else {
            if (currentSession.length > 1) continuousSessions++
            currentSession = [current]
        }
    })

    if (currentSession.length > 1) continuousSessions++

    const sessionDensity = continuousSessions / Math.max(1, hourCount / 10)
    return Math.min(sessionDensity, MAX_SCORE)
}

const analyze = (activities: tt4b.timeline.Activity[]): { busy: number, focus: number } => {
    if (!activities.length) return defaultResult()

    const minTime = activities.map(t => t.start).sort((a, b) => a - b)[0]!
    const maxTime = activities.map(t => t.start + t.duration).sort((a, b) => b - a)[0]!
    const totalRange = maxTime - minTime
    const totalActiveTime = activities.reduce((sum, s) => sum + s.duration, 0)

    // { hourStart: distinct series keys } — same merge dimension as the chart
    const hourlyData = groupBy(activities,
        t => Math.floor(t.start / MILL_PER_HOUR) * MILL_PER_HOUR,
        l => new Set(l.map(t => t.seriesKey)),
    )

    // busyScore = timeDensity * 0.6 + seriesCountPerHour * 0.4
    const timeDensity = totalActiveTime / totalRange
    const timeDensityScore = Math.min(timeDensity / 0.3, MAX_SCORE)
    const maxSeriesCount = Object.values(hourlyData).map(keys => keys.size).sort((a, b) => b - a)[0]!
    const seriesMaxScore = Math.min(maxSeriesCount / 4, MAX_SCORE)
    const busy = timeDensityScore * 0.6 + seriesMaxScore * 0.4

    // focusScore = duration * 0.7 + session * 0.3
    const avgDuration = totalActiveTime / activities.length
    const avgDurationScore = Math.min(avgDuration / (2 * MILL_PER_MINUTE), MAX_SCORE)
    const sessionScore = computeSessionScore(activities, Object.keys(hourlyData).length)
    const focus = avgDurationScore * 0.7 + sessionScore * 0.3

    return { busy, focus }
}

const Score: FunctionalComponent<{ score: number, label: string, desc: string }> = ({ score, label, desc }) => (
    <div class='flex items-center flex-col justify-center gap-2.5'>
        <Typo>
            {`${label} `}
            <Tooltip content={desc}>
                <Typo class='text-sm'>
                    <Icon><InfoFilled /></Icon>
                </Typo>
            </Tooltip>
        </Typo>
        <div class='inline-flex items-center h-8 gap-1.5 text-sm text-fg-strong'>
            <span class='inline-flex items-center gap-1.5'>
                {Array.from({ length: MAX_SCORE }, (_, idx) => (
                    <span key={idx} class='relative inline-flex text-xl text-fill'>
                        <Icon><StarFilled /></Icon>
                        <span
                            v-show={score > idx}
                            class='absolute inset-y-0 inset-x-0 inline-flex overflow-hidden text-warning'
                            style={{ width: `${clamp(score - idx, 0, 1) * 100}%` }}
                        >
                            <Icon class='flex-none'><StarFilled /></Icon>
                        </span>
                    </span>
                ))}
            </span>
            <span>{score.toFixed(1)}</span>
        </div>
    </div>
)

const Summary: FunctionalComponent<{ data: TimelineData }> = ({ data }) => {
    const { busy, focus } = analyze(data.activities)

    return (
        <div class='flex flex-col justify-center gap-7.5 h-full'>
            <Score
                score={busy}
                label={t(msg => msg.dashboard.timeline.busyScore)}
                desc={t(msg => msg.dashboard.timeline.busyScoreDesc)}
            />
            <Score
                score={focus}
                label={t(msg => msg.dashboard.timeline.focusScore)}
                desc={t(msg => msg.dashboard.timeline.focusScoreDesc)}
            />
        </div>
    )
}

export default Summary