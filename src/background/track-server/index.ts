import { IS_FIREFOX } from '@util/constant/environment'
import { isFileUrl } from '@util/pattern'
import type MessageDispatcher from "../message-dispatcher"
import FileTracker from './file-tracker'
import { initTabGroup } from './group'
import { handleTrackTimeEvent } from './normal'
import { handleLimitMediaTime, handleMediaTime, handleRunTime } from './optional'

export default function initTrackServer(messageDispatcher: MessageDispatcher) {
    messageDispatcher
        .register('track.time', async (ev, { tab }) => {
            const url = tab?.url
            // Not to process event from FF file tab
            if (IS_FIREFOX && url && isFileUrl(url)) return
            await handleTrackTimeEvent(ev, tab)
        })
        .register('track.runTime', handleRunTime)
        .register('track.mediaTime', handleMediaTime)
        .register('track.limitMedia', (ev, { tab }) => handleLimitMediaTime(ev, tab))

    initTabGroup()

    // Track file time in background script for FF
    // Not accurate, since can't detect if the tabs are active or not
    IS_FIREFOX && new FileTracker().init()
}
