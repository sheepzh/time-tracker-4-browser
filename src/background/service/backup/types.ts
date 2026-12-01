import type { StatRange } from '@util/day'

export type Auth = {
    token?: string
    login?: tt4b.backup.LoginInfo
}

export interface CoordinatorContext<Cache> {
    cid: string
    auth?: Auth
    login?: tt4b.backup.LoginInfo
    ext?: tt4b.backup.TypeExt
    cache: Cache
    handleCacheChanged: () => Promise<void>
}

/**
 * backup.Coordinator of data synchronizer
 */
export interface Coordinator<Cache> {
    /**
     * Register for client
     */
    updateClients(context: CoordinatorContext<Cache>, clients: tt4b.backup.Client[]): Promise<void>
    /**
     * List all clients
     */
    listAllClients(context: CoordinatorContext<Cache>): Promise<tt4b.backup.Client[]>
    /**
     * Download fragmented data from cloud
     *
     * @param targetCid The client id, default value is the local one in context
     */
    download(context: CoordinatorContext<Cache>, range: StatRange, targetCid?: string): Promise<tt4b.core.Row[]>
    /**
     * Upload fragmented data to cloud
     * @param rows
     */
    upload(context: CoordinatorContext<Cache>, rows: tt4b.core.Row[]): Promise<void>
    /**
     * Test auth
     *
     * @returns errorMsg or null/undefined
     */
    testAuth(auth: Auth, ext: tt4b.backup.TypeExt): Promise<string | undefined>
    /**
     * Clear data
     */
    clear(context: CoordinatorContext<Cache>, client: tt4b.backup.Client): Promise<void>
}