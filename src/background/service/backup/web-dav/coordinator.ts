import {
    deleteDir, judgeDirExist, makeDirs, readFile, writeFile,
    type WebDAVAuth, type WebDAVContext,
} from "@api/web-dav"
import DateIterator from "@util/date-iterator"
import { StatRange } from '@util/day'
import { processDir } from "../common"
import { CLIENT_FILE_NAME, convertClients2Markdown, divideByDate, parseData } from "../markdown"
import type { Auth, Coordinator, CoordinatorContext } from '../types'

function getEndpoint(ext: tt4b.backup.TypeExt | undefined): string | undefined {
    let { endpoint } = ext || {}
    if (endpoint?.endsWith('/')) {
        endpoint = endpoint.substring(0, endpoint.length - 1)
    }
    return endpoint
}

function prepareContext(context: CoordinatorContext<never>): WebDAVContext {
    const { auth, ext } = context
    const endpoint = getEndpoint(ext)
    if (!endpoint) {
        throw new Error('Endpoint must be empty. This can\'t happen, please contact the developer')
    }
    const { acc: username, psw: password } = auth?.login || {}
    if (!username || !password) {
        throw new Error('Neither username nor password must be empty. This can\'t happen, please contact the developer')
    }
    const webDavAuth: WebDAVAuth = { type: "password", username, password }
    return { auth: webDavAuth, endpoint }
}

export default class WebDAVCoordinator implements Coordinator<never> {
    async updateClients(context: CoordinatorContext<never>, clients: tt4b.backup.Client[]): Promise<void> {
        const dirPath = processDir(context?.ext?.dirPath)
        const clientFilePath = `${dirPath}${CLIENT_FILE_NAME}`
        const content = convertClients2Markdown(clients)
        const davContext = prepareContext(context)
        await writeFile(davContext, clientFilePath, content)
    }

    async listAllClients(context: CoordinatorContext<never>): Promise<tt4b.backup.Client[]> {
        const dirPath = processDir(context?.ext?.dirPath)
        const clientFilePath = `${dirPath}${CLIENT_FILE_NAME}`
        const davContext = prepareContext(context)
        try {
            const content = await readFile(davContext, clientFilePath)
            return parseData(content) ?? []
        } catch (e) {
            console.warn("Failed to read WebDav file content", e)
            return []
        }
    }

    async download(context: CoordinatorContext<never>, range: StatRange, targetCid?: string): Promise<tt4b.core.Row[]> {
        const dirPath = processDir(context?.ext?.dirPath)
        const davContext = prepareContext(context)
        targetCid ||= context?.cid

        const groupByDay = await Promise.all([...DateIterator.of(range)].map(async date => {
            const filePath = `${dirPath}${targetCid}/${date}.md`
            const fileContent = await readFile(davContext, filePath)
            return parseData<tt4b.core.Row[]>(fileContent) ?? []
        }))
        return groupByDay.flatMap(group => group)
    }

    async upload(context: CoordinatorContext<never>, rows: tt4b.core.Row[]): Promise<void> {
        const dateAndContents = divideByDate(rows)
        const dirPath = processDir(context?.ext?.dirPath)
        const cid = context?.cid
        const davContext = prepareContext(context)

        const clientPath = await this.checkClientDirExist(davContext, dirPath, cid)

        await Promise.all(
            Object.entries(dateAndContents).map(async ([date, content]) => {
                const filePath = `${clientPath}/${date}.md`
                await writeFile(davContext, filePath, content)
            })
        )
    }

    private async checkClientDirExist(davContext: WebDAVContext, dirPath: string, cid: string) {
        const clientDirPath = `${dirPath}${cid}`
        await makeDirs(davContext, clientDirPath)
        return clientDirPath
    }

    async testAuth(auth: Auth, ext: tt4b.backup.TypeExt): Promise<string | undefined> {
        const endpoint = getEndpoint(ext)
        if (!endpoint) {
            return "The endpoint is blank"
        }
        const { dirPath } = ext || {}
        if (!dirPath) {
            return "The path of directory is blank"
        }
        const { acc, psw } = auth?.login || {}
        if (!acc) {
            return 'Account is blank'
        }
        if (!psw) {
            return 'Password is blank'
        }
        const davAuth: WebDAVAuth = { type: 'password', username: acc, password: psw }
        const davContext: WebDAVContext = { endpoint, auth: davAuth }
        const webDavPath = processDir(dirPath)
        try {
            await makeDirs(davContext, webDavPath)
            const exist = await judgeDirExist(davContext, webDavPath)
            if (!exist) {
                return "Failed to create directory"
            }
        } catch (e) {
            return (e as Error)?.message ?? e?.toString?.() ?? 'Unknown error'
        }
    }

    async clear(context: CoordinatorContext<never>, client: tt4b.backup.Client): Promise<void> {
        const cid = client.id
        const dirPath = processDir(context.ext?.dirPath)
        const davContext = prepareContext(context)
        const clientDirPath = `${dirPath}${cid}/`
        const exist = await judgeDirExist(davContext, clientDirPath)

        if (!exist) return
        await deleteDir(davContext, clientDirPath)
    }
}