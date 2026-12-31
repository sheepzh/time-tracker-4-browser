import { DEFAULT_LIMIT, DEFAULT_TRACKING } from '@util/constant/option'
import { MILL_PER_MINUTE, MILL_PER_SECOND, StatDay } from '@util/day'
import { mockStorage } from '../../__mock__/storage'

mockStorage()

const { default: db } = await import('@db/limit-database')
const { default: optionHolder } = await import('@service/components/option-holder')
const { addLimitFocusTime, addLimitMediaTime } = await import('@service/limit-service')
const { default: siteHolder } = await import('@service/site-service/holder')

// Keep rule IDs unique across tests because MEDIA_LIMIT_END_CACHE is module-scoped
let nextRuleOffset = 0
async function seedRuleOffset() {
    for (let i = 0; i < nextRuleOffset; i++) {
        await db.add({ name: `filler-${i}`, cond: [], enabled: false, allowDelay: false, locked: false })
    }
    nextRuleOffset += 3
}

describe('background/service/limit-service mediaOnly', () => {
    beforeEach(async () => {
        await chrome.storage.local.clear()
        await seedRuleOffset()
        await optionHolder.set({
            ...DEFAULT_TRACKING,
            ...DEFAULT_LIMIT,
            dayStart: 0,
            weekStart: 1,
            limitReminder: false,
            limitReminderDuration: 0,
            limitDelayDuration: 5,
        })
        rstest.spyOn(siteHolder, 'isWhitelist').mockResolvedValue(false)
    })

    afterEach(() => {
        rstest.restoreAllMocks()
    })

    test('focus time ignores mediaOnly rules and media time ignores normal rules', async () => {
        const now = Date.now()
        const normalId = await db.add({
            name: 'normal',
            cond: ['video.example.com'],
            time: 60,
            enabled: true,
            allowDelay: false,
            locked: false,
        })
        const mediaId = await db.add({
            name: 'media',
            cond: ['video.example.com'],
            time: 60,
            enabled: true,
            allowDelay: false,
            locked: false,
            mediaOnly: true,
        })

        const today = StatDay.ofLabel(new Date(now)).toString()
        await addLimitFocusTime('video.example.com', 'https://video.example.com/watch', 5000)

        let all = await db.all()
        expect(all.find(r => r.id === normalId)?.records[today]?.mill).toBe(5000)
        expect(all.find(r => r.id === mediaId)?.records[today]?.mill ?? 0).toBe(0)

        await addLimitMediaTime('video.example.com', 'https://video.example.com/watch', now, now + 3000)

        all = await db.all()
        expect(all.find(r => r.id === normalId)?.records[today]?.mill).toBe(5000)
        expect(all.find(r => r.id === mediaId)?.records[today]?.mill).toBe(3000)
    })

    test('deduplicates overlapping media ticks across tabs for the same rule', async () => {
        const base = Date.now()
        const mediaId = await db.add({
            name: 'media-dedup',
            cond: ['music.example.com'],
            time: 60,
            enabled: true,
            allowDelay: false,
            locked: false,
            mediaOnly: true,
        })
        const today = StatDay.ofLabel(new Date(base)).toString()

        await Promise.all([
            addLimitMediaTime('music.example.com', 'https://music.example.com/a', base, base + 2000),
            addLimitMediaTime('music.example.com', 'https://music.example.com/b', base + 500, base + 2500),
        ])

        const all = await db.all()
        expect(all.find(r => r.id === mediaId)?.records[today]?.mill).toBe(2500)
    })

    test('splits media time across midnight and triggers limited/reminder', async () => {
        const today = StatDay.ofLabel(new Date())
        const todayStart = today.startTime(0)
        const yesterdayStr = today.prev().toString()
        const todayStr = today.toString()

        await optionHolder.set({
            limitReminder: true,
            limitReminderDuration: 1,
        })

        const mediaId = await db.add({
            name: 'media-cross-day',
            cond: ['stream.example.com'],
            time: 70,
            enabled: true,
            allowDelay: false,
            locked: false,
            mediaOnly: true,
        })

        const reminderRes = await addLimitMediaTime(
            'stream.example.com',
            'https://stream.example.com/live',
            todayStart - 2000,
            todayStart + 15 * MILL_PER_SECOND,
        )
        expect(reminderRes.limited).toHaveLength(0)
        expect(reminderRes.reminder?.items.map(i => i.id)).toEqual([mediaId])

        const all = await db.all()
        const rec = all.find(r => r.id === mediaId)
        expect(rec?.records[yesterdayStr]?.mill).toBe(2000)
        expect(rec?.records[todayStr]?.mill).toBe(15 * MILL_PER_SECOND)

        const limitedRes = await addLimitMediaTime(
            'stream.example.com',
            'https://stream.example.com/live',
            todayStart + 15 * MILL_PER_SECOND,
            todayStart + 15 * MILL_PER_SECOND + MILL_PER_MINUTE,
        )
        expect(limitedRes.limited.map(i => i.id)).toEqual([mediaId])
    })

    test('respects whitelist for media limits', async () => {
        rstest.spyOn(siteHolder, 'isWhitelist').mockResolvedValue(true)
        const base = Date.now()
        const mediaId = await db.add({
            name: 'media-white',
            cond: ['white.example.com'],
            time: 10,
            enabled: true,
            allowDelay: false,
            locked: false,
            mediaOnly: true,
        })

        const res = await addLimitMediaTime('white.example.com', 'https://white.example.com', base, base + 20_000)
        expect(res.limited).toHaveLength(0)
        const all = await db.all()
        expect(all.find(r => r.id === mediaId)?.records).toEqual({})
    })
})
