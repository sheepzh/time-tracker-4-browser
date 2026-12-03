import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue'

export function useValues<T extends Record<string, any>>(
    refs: { [K in keyof T]: MaybeRefOrGetter<T[K]> },
): ComputedRef<T> {
    return computed(() => {
        const entries = Object.entries(refs).map(([k, ref]) => [k, toValue(ref)])
        return Object.fromEntries(entries) as T
    })
}