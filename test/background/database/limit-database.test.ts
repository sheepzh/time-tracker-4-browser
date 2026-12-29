import db from "@db/limit-database"
import { StatDay } from '@util/day'
import { mockStorage } from "../../__mock__/storage"
import { mockLegacyData } from './migratable'

describe('limit-database', () => {
    beforeAll(() => mockStorage())

    beforeEach(async () => chrome.storage.local.clear())
    test('save, all, remove', async () => {
        const toAdd: tt4b.limit.Rule = {
            id: 1,
            name: "foobar",
            cond: ['123'],
            time: 20,
            enabled: true,
            allowDelay: false,
            locked: false,
        }
        const id = await db.add(toAdd)
        let all: tt4b.limit.Rule[] = await db.all()
        expect(all.length).toEqual(1)
        let { cond, time, name, enabled, allowDelay } = all[0] ?? {}
        expect(cond).toEqual(toAdd.cond)
        expect(time).toEqual(toAdd.time)
        expect(name).toEqual(toAdd.name)
        expect(enabled).toEqual(toAdd.enabled)
        expect(allowDelay).toEqual(toAdd.allowDelay)

        await db.batchRemove([id + 1]) // Not exist, no error throws
        all = await db.all()
        expect(all.length).toEqual(1)

        await db.batchRemove([id])
        all = await db.all()
        expect(all.length).toEqual(0)
    })

    test("update waste", async () => {
        const date = StatDay.ofLabel(new Date()).toString()
        const id1 = await db.add({
            name: "foobar",
            cond: ["a.*.com"],
            time: 21,
            enabled: true,
            allowDelay: false,
            locked: false,
        })
        await db.add({
            name: "foobar",
            cond: ["*.b.com"],
            time: 20,
            enabled: true,
            allowDelay: false,
            locked: false,
        })
        await db.updateWaste(date, {
            [id1]: 10,
            // Not exist, no error throws
            [-1]: 20,
        })
        const all = await db.all()
        const used = all.find(a => a.cond?.includes("a.*.com"))
        expect(used?.records?.[date]).toBeTruthy()
        expect(used?.records?.[date]?.mill).toEqual(10)
    })

    test("import data", async () => {
        const cond1: MakeOptional<tt4b.limit.Rule, 'id'> = {
            name: 'foobar1',
            cond: ["cond1"],
            time: 20,
            allowDelay: false,
            enabled: true,
            locked: false,
        }
        const cond2: MakeOptional<tt4b.limit.Rule, 'id'> = {
            name: 'foobar2',
            cond: ["cond2"],
            time: 20,
            allowDelay: false,
            enabled: false,
            locked: false,
        }
        await db.add(cond1)
        await db.add(cond2)
        const data2Import = await db.storage.get()

        // clear
        chrome.storage.local.clear()
        expect(await db.all()).toEqual([])

        await db.importData(mockLegacyData(data2Import))
        const imported = await db.all()

        const cond2After = imported.find(a => a.cond?.includes("cond2"))
        expect(Object.values(cond2After?.records || {})).toBeTruthy()
        expect(cond2After?.allowDelay).toEqual(cond2.allowDelay)
        expect(cond2After?.enabled).toEqual(cond2.enabled)
    })

    test("import data2", async () => {
        const importData: Record<string, any> = {}
        // Invalid data, no error throws
        await db.importData(mockLegacyData(importData))
        // Valid data
        importData["__timer__LIMIT"] = {}
        await db.importData(mockLegacyData(importData))
        expect(await db.all()).toEqual([])
    })

    test('mediaOnly persistence and export/import', async () => {
        const id = await db.add({
            name: 'media rule',
            cond: ['video.example.com'],
            time: 60,
            enabled: true,
            allowDelay: false,
            locked: false,
            mediaOnly: true,
        })
        let all = await db.all()
        expect(all[0]?.mediaOnly).toBe(true)

        const exported = await db.exportData()
        await chrome.storage.local.clear()
        await db.importData({
            __meta__: { version: '4.8.2', ts: Date.now() },
            __limit__: exported,
        })
        all = await db.all()
        expect(all.length).toBe(1)
        expect(all[0]?.mediaOnly).toBe(true)

        await db.batchUpdate([{ ...all[0]!, mediaOnly: undefined }])
        all = await db.all()
        expect(all[0]?.id).toBe(id)
        expect(all[0]?.mediaOnly).toBeUndefined()
    })

    test('concurrent updateWaste calls do not overwrite each other', async () => {
        const date = StatDay.ofLabel(new Date()).toString()
        const id1 = await db.add({
            name: 'normal',
            cond: ['a.example.com'],
            time: 60,
            enabled: true,
            allowDelay: false,
            locked: false,
        })
        const id2 = await db.add({
            name: 'media',
            cond: ['b.example.com'],
            time: 60,
            enabled: true,
            allowDelay: false,
            locked: false,
            mediaOnly: true,
        })

        await Promise.all([
            db.updateWaste(date, { [id1]: 1500 }),
            db.updateWaste(date, { [id2]: 2500 }),
        ])

        const all = await db.all()
        expect(all.find(r => r.id === id1)?.records[date]?.mill).toBe(1500)
        expect(all.find(r => r.id === id2)?.records[date]?.mill).toBe(2500)
    })
})