/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { addSite } from '@api/sw/site'
import CateEdit from '@app/components/common/CateEdit'
import { t } from '@app/locale'
import { Check } from "@element-plus/icons-vue"
import { useOperation } from '@hooks'
import { Button, Dialog, Form, FormItem, Input, type DialogInstance, type FormInstance } from '@pages/ui'
import { supportCategory } from "@util/site"
import { computed, defineComponent, reactive, ref } from "vue"
import HostSelect from "./HostSelect"

type FormData = {
    /**
     * Value of alias key
     */
    key: tt4b.site.SiteKey | undefined
    alias: string | undefined
    category: number | undefined
}

export type ModifyInstance = {
    add: NoArgCallback
}

export const Modify = defineComponent<{ onSave: NoArgCallback }>((props, { expose }) => {
    const dialog = ref<DialogInstance>()
    const formData = reactive<FormData>({
        key: undefined,
        alias: undefined,
        category: undefined,
    })
    const showCate = computed(() => supportCategory(formData.key))
    const form = ref<FormInstance>()

    const add = () => {
        formData.key = formData.alias = undefined
        dialog.value?.open()
    }
    expose({ add } satisfies ModifyInstance)

    const handleAdd = useOperation(async () => {
        if (!form.value?.validate()) return false

        let { key: siteKey, alias } = formData
        if (!siteKey) return false

        alias = alias?.trim()
        const errMsg = await addSite({ ...siteKey, alias, cate: formData.category })
        if (errMsg) throw errMsg
        dialog.value?.close()
    }, { onSuccess: () => props.onSave?.() })

    return () => (
        <Dialog
            ref={dialog}
            class='w-150'
            title={t(msg => msg.button.create)}
            modalDisabled
            v-slots={{
                footer: () => (
                    <Button type="primary" icon={Check} onClick={handleAdd}>
                        {t(msg => msg.button.save)}
                    </Button>
                )
            }}
        >
            <Form model={formData} ref={form} labelClass='w-32'>
                <FormItem prop="key" label={t(msg => msg.item.host)}>
                    <HostSelect modelValue={formData.key} onChange={val => formData.key = val} />
                </FormItem>
                <FormItem prop="alias" label={t(msg => msg.siteManage.column.alias)}>
                    <Input
                        modelValue={formData.alias}
                        onChange={val => formData.alias = val}
                        onKeydown={ev => ev.key === "Enter" && handleAdd()}
                    />
                </FormItem>
                {showCate.value && (
                    <FormItem prop="category" label={t(msg => msg.siteManage.column.cate)}>
                        <CateEdit
                            select
                            modelValue={formData.category}
                            onChange={val => formData.category = val}
                        />
                    </FormItem>
                )}
            </Form>
        </Dialog>
    )
}, { props: ['onSave'] })
