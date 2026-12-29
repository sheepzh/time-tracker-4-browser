/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { setBadgeBgColor, setBadgeText } from "@api/chrome/action"
import { listTabs, onTabUpdated } from "@api/chrome/tab"
import { getLastFocusedId, isNoneWindowId, onWindowFocusChanged } from "@api/chrome/window"
import { getToday } from '@service/components/calendar'
import focusHolder from '@service/focus/holder'
import { selectLimit } from '@service/limit-service'
import siteHolder from '@service/site-service/holder'
import { IS_MOBILE, isNotTrackable } from "@util/constant/environment"
import { MILL_PER_HOUR, MILL_PER_MINUTE, MILL_PER_SECOND } from "@util/day"
import { extractHostname } from "@util/pattern"
import statDatabase from "./database/stat-database"
import type MessageDispatcher from './message-dispatcher'
import optionHolder from "./service/components/option-holder"

type BadgeLocation = {
    /**
     * The tab id of badge text show display with
     */
    tabId: number
    /**
     * The url of tab
     */
    url: string
}

function mill2Str(milliseconds: number) {
    if (milliseconds < MILL_PER_MINUTE) {
        // no more than 1 minutes
        return `${Math.round(milliseconds / MILL_PER_SECOND)}s`
    } else if (milliseconds < MILL_PER_HOUR) {
        // no more than 1 hour
        return `${Math.round(milliseconds / MILL_PER_MINUTE)}m`
    } else {
        const hours = milliseconds / MILL_PER_HOUR
        return hours < 10 ? `${hours.toFixed(1)}h` : `${Math.round(hours)}h`
    }
}

async function findActiveTab(windowId?: number): Promise<BadgeLocation | undefined> {
    windowId ??= await getLastFocusedId()
    if (isNoneWindowId(windowId)) return undefined
    const tabs = await listTabs({ windowId, active: true })
    // Fix #131 — Edge can return two active tabs (e.g. edge://newtab/).
    for (const { id: tabId, url } of tabs) {
        if (!tabId || !url || isNotTrackable(url)) continue
        return { tabId, url }
    }
    return undefined
}

async function clearAllBadge(): Promise<void> {
    const tabs = await listTabs()
    if (!tabs?.length) return
    for (const { id } of tabs) id != null && await setBadgeText('', id)
}

class BadgeManager {
    #pausedTabId: number | undefined
    #current: BadgeLocation | undefined
    #visible = false
    #countLocalFiles = false
    #showMediaLimit = false

    async init(messageDispatcher: MessageDispatcher) {
        if (IS_MOBILE) return // do nothing on Android/iOS, since badge text is not supported

        const option = await optionHolder.get()
        await this.processOption(option)
        optionHolder.addChangeListener(opt => this.processOption(opt))
        messageDispatcher.register('cs.trackingPauseChanged', (isPaused, sender) => {
            const tabId = sender?.tab?.id
            void (isPaused ? this.pause(tabId) : this.resume(tabId))
        })
        onWindowFocusChanged(async windowId => {
            this.#current = await findActiveTab(windowId)
            await this.render()
        })
        onTabUpdated(async (tabId, { url }, { active }) => {
            if (!active || !url) return
            this.#current = { tabId, url }
            await this.render()
        })
        await this.updateFocus()
    }

    private async pause(tabId?: number) {
        if (typeof tabId !== 'number') return
        this.#pausedTabId = tabId
        await this.render()
    }

    private async resume(tabId?: number) {
        if (typeof this.#pausedTabId !== 'number') return
        if (typeof tabId !== 'number' || this.#pausedTabId !== tabId) return
        this.#pausedTabId = undefined
        await this.render()
    }

    async updateFocus(target?: BadgeLocation) {
        this.#current = target ?? await findActiveTab()
        await this.render()
    }

    async refreshTab(tabId?: number) {
        if (tabId === undefined || this.#current?.tabId !== tabId) return
        await this.render()
    }

    private async processOption(option: tt4b.option.DefaultOption) {
        const { displayBadgeText, badgeBgColor, countLocalFiles, limitMediaBadge } = option

        const changed = this.#visible !== displayBadgeText
            || this.#countLocalFiles !== countLocalFiles
            || this.#showMediaLimit !== limitMediaBadge
        this.#countLocalFiles = countLocalFiles
        this.#visible = displayBadgeText
        this.#showMediaLimit = limitMediaBadge

        if (!this.#visible) {
            await clearAllBadge()
        } else {
            await setBadgeBgColor(badgeBgColor)
            if (changed) await this.render()
        }
    }

    async render(): Promise<void> {
        const focusBadge = focusHolder.badge
        if (focusBadge) {
            // Set focus badge with for all tabs
            return await setBadgeText(focusBadge)
        }
        const badgeText = await this.resolveBadgeText()
        await setBadgeText(badgeText, this.#current?.tabId)
    }

    private async resolveBadgeText(): Promise<string> {
        if (!this.#current || !this.#visible) return ''
        const { url, tabId } = this.#current
        if (isNotTrackable(url)) return '∅'
        const { host, protocol } = extractHostname(url)
        if (protocol === 'file' && !this.#countLocalFiles) return '∅'
        if (await siteHolder.isWhitelist(host, url)) return 'W'
        if (this.#pausedTabId === tabId) return 'P'
        if (this.#showMediaLimit) {
            const mediaRules = (await selectLimit({ url, effective: true })).filter(item => item.mediaOnly)
            if (mediaRules.length) {
                return mill2Str(Math.max(...mediaRules.map(item => item.waste)))
            }
        }
        const today = await getToday()
        const { focus } = await statDatabase.get(host, today)
        return mill2Str(focus)
    }
}

const badgeManager = new BadgeManager()

export default badgeManager
