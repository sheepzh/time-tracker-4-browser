import { initDarkTheme } from "@pages/util/dark-mode"
import { FRAME_READY, isRequest, type FrameResponse } from "@popup/types"
import { injectSkeletonCss } from './style/skeleton'

function injectFrame() {
    const iframe = document.createElement('iframe')
    iframe.src = 'popup.html'
    iframe.style.display = 'block'
    iframe.style.visibility = 'hidden'
    document.body.append(iframe)

    window.onmessage = ({ data: evData, source }: MessageEvent) => {
        if (!isRequest(evData)) return
        const { stamp, data } = evData
        if (data !== FRAME_READY) return
        iframe.style.visibility = 'visible'
        source?.postMessage?.({ stamp } satisfies FrameResponse)
    }
}

/**
 * Skeleton screen of popup
 */
async function main() {
    // Calculate the latest mode
    initDarkTheme()
    await injectSkeletonCss()

    setTimeout(() => injectFrame())
}

main()