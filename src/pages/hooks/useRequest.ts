import { ElLoadingService, type LoadingInstance, type LoadingOptions } from "element-plus"
import {
    onBeforeMount, onMounted, ref, shallowRef, toValue, watch, watchEffect, type Ref, type ShallowRef, type WatchSource
} from "vue"

export type RequestOption<T, P extends any[]> = {
    manual?: boolean
    defaultValue?: T
    loadingTarget?: string | Ref<HTMLElement | undefined> | Getter<HTMLElement | undefined>
    loadingText?: string
    loadingOptions?: LoadingOptions
    defaultParam?: P
    deps?: WatchSource<unknown> | WatchSource<unknown>[]
    onSuccess?: (result: T, before: T | undefined, ...p: P) => void,
    onError?: (e: unknown) => void
}

export type RequestResult<T, P extends any[]> = {
    data: ShallowRef<T>
    refresh: (...p: P) => void
    refreshAsync: (...p: P) => Promise<void>
    loading: ShallowRef<boolean>
}

const findLoadingEl = async (target: RequestOption<unknown, unknown[]>['loadingTarget']): Promise<string | HTMLElement | undefined> => {
    if (!target) return undefined
    if (typeof target === 'string') return target
    return toValue(target)
}

export function useRequest<P extends any[], T>(
    getter: (...p: P) => Awaitable<T>,
    option: MakeRequired<RequestOption<T, P>, 'defaultValue'>,
): RequestResult<T, P>
export function useRequest<P extends any[], T>(
    getter: (...p: P) => Awaitable<T | undefined>,
    option?: RequestOption<T, P>,
): RequestResult<T | undefined, P>
export function useRequest<P extends any[], T>(
    getter: (...p: P) => Promise<T> | T,
    option?: RequestOption<T, P>,
): RequestResult<T, P> {
    const {
        deps, manual,
        defaultValue, defaultParam = ([] as any[] as P), loadingTarget,
        onSuccess, onError,
    } = option ?? {}
    const data = shallowRef(defaultValue) as ShallowRef<T>
    const loading = ref(false)
    const createLoading = useLoading(option)

    const refreshAsync = async (...p: P) => {
        loading.value = true
        let loadingInstance: LoadingInstance | null | undefined
        try {
            const pending = getter?.(...p)
            loadingInstance = await createLoading?.()
            const value = await pending
            const before = data.value
            data.value = value
            onSuccess?.(value, before, ...p)
        } catch (e) {
            console.log("Errored when requesting", e)
            onError?.(e)
        } finally {
            loading.value = false
            loadingInstance?.close?.()
        }
    }
    const refresh = (...p: P): void => void refreshAsync(...p)
    // If loading target specified, do first query after mounted
    const hook = loadingTarget ? onMounted : onBeforeMount
    const sources = deps && (!Array.isArray(deps) || deps.length) ? deps : undefined
    if (manual) {
        sources && watch(sources, () => refresh(...defaultParam), { deep: true })
    } else if (deps) {
        hook(() => refresh(...defaultParam))
        sources && watch(sources, () => refresh(...defaultParam), { deep: true })
    } else {
        // Nothing declared, let the getter collect its own dependencies
        hook(() => watchEffect(() => refresh(...defaultParam)))
    }
    return { data, refresh, refreshAsync, loading }
}

const useLoading = (option?: RequestOption<any, any>): Getter<LoadingInstance | null> | null => {
    const { loadingTarget, loadingText, loadingOptions } = option ?? {}

    if (loadingOptions) return () => ElLoadingService(loadingOptions)
    if (loadingTarget || loadingText) {
        return async () => {
            let loadingEl = await findLoadingEl(loadingTarget)
            // fallback use document
            if (loadingText) loadingEl ??= document.body
            return loadingEl ? ElLoadingService({ target: loadingEl, text: loadingText }) : null
        }
    }
    return null
}

export function useManualRequest<P extends any[], T>(
    getter: (...p: P) => Awaitable<T>,
    option: MakeRequired<Omit<RequestOption<T, P>, 'manual'>, 'defaultValue'>,
): RequestResult<T, P>
export function useManualRequest<P extends any[], T>(
    getter: (...p: P) => Awaitable<T | undefined>,
    option?: Omit<RequestOption<T, P>, 'manual'>,
): RequestResult<T | undefined, P>
export function useManualRequest<P extends any[], T>(
    getter: (...p: P) => Promise<T> | T,
    option?: Omit<RequestOption<T, P>, 'manual'>,
): RequestResult<T | undefined, P> {
    return useRequest(getter, { ...option, manual: true })
}