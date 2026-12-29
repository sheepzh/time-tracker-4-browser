import type { InjectionKey, Ref } from 'vue'

export const FORM_ITEM_ERROR: InjectionKey<Ref<string>> = Symbol('FormItem')