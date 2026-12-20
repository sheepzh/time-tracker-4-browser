import type { InjectionKey, Ref } from 'vue'

type FormItemText = {
    error: Ref<string>
}

export const FORM_ITEM_KEY: InjectionKey<FormItemText> = Symbol('FormItem')