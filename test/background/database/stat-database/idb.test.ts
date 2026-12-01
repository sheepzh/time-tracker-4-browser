import { zeroResult, zeroRow } from '@db/stat-database/common'
import { IDBStatDatabase } from '@db/stat-database/idb'
import { dayOf } from '../../helper'

const GOOGLE = 'www.google.com'
const GITHUB = 'www.github.com'
const GITHUB_VIRTUAL = 'www.github.com/sheepzh/**'
const GROUP_1 = 1
const GROUP_2 = 2
const MAYBE_GROUP_1 = '1'

const db = new IDBStatDatabase()

const D_20240601 = dayOf(2024, 6, 1)
const D_20240602 = dayOf(2024, 6, 2)
const D_19900705 = dayOf(1990, 7, 5)
const D_20221126 = dayOf(2022, 11, 26)

describe('stat-database/idb', () => {
    beforeEach(() => db.clear())

    test('accumulate', async () => {
        await db.accumulate(GITHUB, D_20240601, { focus: 10, time: 20 })
        await db.accumulate(GOOGLE, D_20221126, { focus: 1, time: 0 })
        await db.accumulateGroup(GROUP_1, D_20240601, { focus: 5, time: 10 })

        // Hosts
        const github = await db.get(GITHUB, D_20240601)
        expect(github).toEqual({ host: GITHUB, date: '20240601', focus: 10, time: 20 } satisfies tt4b.core.Row)

        const google = await db.get(GOOGLE, D_20221126)
        expect(google).toEqual({ host: GOOGLE, date: '20221126', focus: 1, time: 0 } satisfies tt4b.core.Row)

        // Date not exist
        const notExist = await db.get(GOOGLE, D_20240601)
        expect(notExist).toEqual(zeroRow(GOOGLE, '20240601'))

        // list
        const list = await db.select()
        expect(list).toEqual([
            { host: GOOGLE, date: '20221126', focus: 1, time: 0 },
            { host: GITHUB, date: '20240601', focus: 10, time: 20 },
        ] satisfies tt4b.core.Row[])

        // Groups
        const byGroupId = await db.get(`${GROUP_1}`, D_20240601)
        expect(byGroupId).toMatchObject(zeroResult())

        const groups = await db.selectGroup({ date: '20240601' })
        expect(groups).toEqual([{ host: `${GROUP_1}`, date: '20240601', focus: 5, time: 10 } satisfies tt4b.core.Row])
    })

    test('batchAccumulate', async () => {
        // Noise data
        await db.accumulateGroup(GROUP_1, D_20240602, { focus: 5, time: 10 })

        await db.batchAccumulate({
            [GOOGLE]: { focus: 1, time: 0 },
            [GITHUB]: { focus: 10, time: 20 },
            [MAYBE_GROUP_1]: { focus: 5, time: 10 },
        }, D_20240602)

        expect(await db.get(GITHUB, D_20240602))
            .toEqual({ host: GITHUB, date: '20240602', focus: 10, time: 20 } satisfies tt4b.core.Row)
        expect(await db.get(GOOGLE, D_20240602))
            .toEqual({ host: GOOGLE, date: '20240602', focus: 1, time: 0 } satisfies tt4b.core.Row)
        expect(await db.get(MAYBE_GROUP_1, D_20240602))
            .toEqual({ host: MAYBE_GROUP_1, date: '20240602', focus: 5, time: 10 } satisfies tt4b.core.Row)

        await db.batchAccumulate({ [GOOGLE]: { focus: 0, time: 1 } }, D_20240602)

        expect(await db.get(GOOGLE, D_20240602)).toEqual({ host: GOOGLE, date: '20240602', focus: 1, time: 1 } satisfies tt4b.core.Row)
    })

    test('accumulate merges run and media', async () => {
        await db.accumulate(GITHUB, D_19900705, { focus: 0, time: 0, run: 2, media: 3 })
        await db.accumulate(GITHUB, D_19900705, { focus: 0, time: 0, run: 5, media: 7 })

        expect(await db.get(GITHUB, D_19900705))
            .toEqual({ host: GITHUB, date: '19900705', focus: 0, time: 0, run: 7, media: 10 } satisfies tt4b.core.Row)
    })

    test('multiple indexes', async () => {
        // Insert noise data
        await db.accumulateGroup(GROUP_1, D_19900705, { focus: 30, time: 20 })

        await db.batchAccumulate({
            [GOOGLE]: { focus: 1, time: 0 },
            [GITHUB]: { focus: 10, time: 20 },
            [GITHUB_VIRTUAL]: { focus: 5, time: 10 },
        }, D_19900705)

        await db.batchAccumulate({
            [GOOGLE]: { focus: 1, time: 0 },
            [GITHUB]: { focus: 10, time: 20 },
        }, D_20221126)

        await db.accumulateGroup(GROUP_1, D_19900705, { focus: 5, time: 10 })
        await db.accumulateGroup(GROUP_1, D_20221126, { focus: 1, time: 1 })

        // Query by date index
        expect(await db.select({ date: [, '19900705'] })).toEqual([
            { host: GITHUB, date: '19900705', focus: 10, time: 20 },
            { host: GOOGLE, date: '19900705', focus: 1, time: 0 },
        ] satisfies tt4b.core.Row[])
        expect(await db.select({ date: '19900705' })).toEqual([
            { host: GITHUB, date: '19900705', focus: 10, time: 20 },
            { host: GOOGLE, date: '19900705', focus: 1, time: 0 },
        ] satisfies tt4b.core.Row[])
        expect(await db.select({ date: ['19900705', '20221126'] })).toEqual([
            { host: GITHUB, date: '19900705', focus: 10, time: 20 },
            { host: GOOGLE, date: '19900705', focus: 1, time: 0 },
            { host: GITHUB, date: '20221126', focus: 10, time: 20 },
            { host: GOOGLE, date: '20221126', focus: 1, time: 0 },
        ] satisfies tt4b.core.Row[])
        // Same as above, but reversed order
        expect(await db.select({ date: ['20221126', '19900705'] })).toEqual([
            { host: GITHUB, date: '19900705', focus: 10, time: 20 },
            { host: GOOGLE, date: '19900705', focus: 1, time: 0 },
            { host: GITHUB, date: '20221126', focus: 10, time: 20 },
            { host: GOOGLE, date: '20221126', focus: 1, time: 0 },
        ] satisfies tt4b.core.Row[])
        // Including virtual
        expect(await db.select({ date: '19900705', virtual: true })).toEqual([
            { host: GITHUB, date: '19900705', focus: 10, time: 20 },
            { host: GITHUB_VIRTUAL, date: '19900705', focus: 5, time: 10 },
            { host: GOOGLE, date: '19900705', focus: 1, time: 0 },
        ] satisfies tt4b.core.Row[])

        // Query by host
        expect(await db.select({ keys: GOOGLE })).toEqual([
            { host: GOOGLE, date: '19900705', focus: 1, time: 0 },
            { host: GOOGLE, date: '20221126', focus: 1, time: 0 },
        ] satisfies tt4b.core.Row[])
        expect(await db.select({ keys: GITHUB })).toEqual([
            { host: GITHUB, date: '19900705', focus: 10, time: 20 },
            { host: GITHUB, date: '20221126', focus: 10, time: 20 },
        ] satisfies tt4b.core.Row[])
        expect(await db.select({ keys: GITHUB_VIRTUAL })).toEqual([] satisfies tt4b.core.Row[])
        expect(await db.select({ keys: GITHUB_VIRTUAL, virtual: true })).toEqual([
            { host: GITHUB_VIRTUAL, date: '19900705', focus: 5, time: 10 },
        ] satisfies tt4b.core.Row[])

        // Query by date and host index
        expect(await db.select({ date: '19900705', keys: GOOGLE })).toEqual([
            { host: GOOGLE, date: '19900705', focus: 1, time: 0 },
        ] satisfies tt4b.core.Row[])
        expect(await db.select({ date: '19900705', keys: GITHUB_VIRTUAL })).toEqual([] satisfies tt4b.core.Row[])
        expect(await db.select({ date: '19900705', keys: GITHUB_VIRTUAL, virtual: true })).toEqual([
            { host: GITHUB_VIRTUAL, date: '19900705', focus: 5, time: 10 },
        ] satisfies tt4b.core.Row[])
    })

    test('delete', async () => {
        await db.batchAccumulate({
            [GOOGLE]: { focus: 1, time: 0 },
            [GITHUB]: { focus: 10, time: 20 },
            [GITHUB_VIRTUAL]: { focus: 5, time: 10 },
            [MAYBE_GROUP_1]: { focus: 222, time: 222 },
        }, D_19900705)

        expect((await db.select({ virtual: true })).length).toEqual(4)

        await db.delete({ host: GOOGLE, date: '19900705' })
        expect(await db.get(GOOGLE, D_19900705)).toEqual(zeroRow(GOOGLE, '19900705'))

        await db.deleteByHost(GITHUB)
        expect(await db.get(GITHUB, D_19900705)).toEqual(zeroRow(GITHUB, '19900705'))

        await db.deleteByGroup(GROUP_1)
        expect(await db.get(MAYBE_GROUP_1, D_19900705))
            .toEqual({ host: MAYBE_GROUP_1, date: '19900705', focus: 222, time: 222 } satisfies tt4b.core.Row)

        await db.delete({ host: MAYBE_GROUP_1, date: '19900705' }, { host: GITHUB_VIRTUAL, date: '19900705' })
        expect(await db.select({ virtual: true })).toEqual([] satisfies tt4b.core.Row[])
    })

    test('multiple select groups', async () => {
        // Insert noise data
        await db.batchAccumulate({
            [GOOGLE]: { focus: 1, time: 0 },
            [GITHUB]: { focus: 10, time: 20 },
            [GITHUB_VIRTUAL]: { focus: 5, time: 10 },
            [MAYBE_GROUP_1]: { focus: 222, time: 222 },
        }, D_19900705)

        await db.accumulateGroup(GROUP_1, D_20221126, { focus: 1, time: 1 })
        await db.accumulateGroup(GROUP_2, D_20221126, { focus: 2, time: 2 })
        await db.accumulateGroup(GROUP_1, D_19900705, { focus: 3, time: 3 })
        await db.accumulateGroup(GROUP_2, D_19900705, { focus: 4, time: 4 })

        expect(await db.selectGroup({ date: '19900705' })).toEqual([
            { date: '19900705', host: `${GROUP_1}`, focus: 3, time: 3 },
            { date: '19900705', host: `${GROUP_2}`, focus: 4, time: 4 },
        ] satisfies tt4b.core.Row[])

        expect(await db.selectGroup({ date: ['19900705', '20221126'], keys: GROUP_1.toString() })).toEqual([
            { date: '19900705', host: `${GROUP_1}`, focus: 3, time: 3 },
            { date: '20221126', host: `${GROUP_1}`, focus: 1, time: 1 },
        ] satisfies tt4b.core.Row[])
    })
})
