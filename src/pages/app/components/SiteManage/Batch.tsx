import { changeSitesCate, deleteSites, fillInitialAlias } from '@api/sw/site'
import { t } from '@app/locale'
import { Check, Close, Delete, Grid, MagicStick, WarnTriangleFilled } from '@element-plus/icons-vue'
import { useOperation } from '@hooks'
import { Button, Dialog, Form, FormItem, Message, MessageBox, type DialogInstance } from '@pages/ui'
import { supportCategory } from '@util/site'
import { defineComponent, ref } from 'vue'
import CateEdit from '../common/CateEdit'

type Props = {
    list: tt4b.site.SiteInfo[]
    onDone: NoArgCallback
}

export const Batch = defineComponent<Props>(props => {
    const dialog = ref<DialogInstance>()
    const targetCate = ref<number>()

    const batchChange = () => {
        if (!props.list.length) {
            return Message.info("No site selected")
        }
        const supported = props.list.filter(supportCategory)
        if (!supported.length) {
            return Message.info("Selected sites don't support category")
        }
        targetCate.value = undefined
        dialog.value?.open()
    }

    const onCateChangeConfirm = useOperation(async () => {
        const cateId = targetCate.value
        if (!cateId) throw "Category not selected"
        const supported = props.list.filter(supportCategory)
        await changeSitesCate(cateId, ...supported)
    }, {
        onSuccess: () => {
            dialog.value?.close()
            props.onDone?.()
        }
    })

    const batchDelete = useOperation(async () => {
        if (!props.list.length) throw "No site selected"
        const msg = t(msg => msg.siteManage.msg.batchDeleteMsg)
        const title = t(msg => msg.button.batchDelete)
        await MessageBox.confirm(msg, { type: 'danger', title, icon: WarnTriangleFilled })
        await deleteSites(...props.list)
    }, { onSuccess: props.onDone })

    const fillAlias = useOperation(() => fillInitialAlias(props.list), { onSuccess: props.onDone })

    return () => <>
        <div class='flex gap-2.5'>
            <Button type='primary' effect='link' size='small' icon={Grid} onClick={batchChange}>
                {t(msg => msg.siteManage.cate.change)}
            </Button>
            <Button type='primary' effect='link' size='small' icon={MagicStick} onClick={fillAlias}>
                {t(msg => msg.siteManage.autoFillAlias)}
            </Button>
            <Button type='primary' effect='link' size='small' icon={Delete} onClick={batchDelete}>
                {t(msg => msg.button.delete)}
            </Button>
        </div>
        <Dialog
            ref={dialog}
            title={t(msg => msg.siteManage.cate.change)}
            class='w-80'
            v-slots={{
                default: () => <Form>
                    <FormItem label={t(msg => msg.siteManage.cate.name)} required>
                        <CateEdit select modelValue={targetCate.value} onChange={val => targetCate.value = val} />
                    </FormItem>
                </Form>,
                footer: () => (
                    <div class='flex justify-end gap-3'>
                        <Button icon={Close} onClick={() => dialog.value?.close()}>
                            {t(msg => msg.button.cancel)}
                        </Button>
                        <Button icon={Check} type='primary' onClick={onCateChangeConfirm}>
                            {t(msg => msg.button.confirm)}
                        </Button>
                    </div>
                )
            }}
        >

        </Dialog>
    </>
}) 