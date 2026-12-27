import { useMounted } from './useMounted'

export const useWindowListener = <K extends keyof WindowEventMap>(type: K, listener: (this: Window, ev: WindowEventMap[K]) => any, options?: AddEventListenerOptions) => {
    if (typeof window === 'undefined') return
    useMounted(() => {
        const controller = new AbortController()
        window.addEventListener(type, listener, { ...options, signal: controller.signal })
        return () => controller.abort()
    })
}