/**
 * Copyright (c) 2023 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { checkAuth, getLastBackUp, syncData } from "@api/sw/backup"
import { dateTimeFmt, t } from '@app/locale'
import { Operation, UploadFilled } from "@element-plus/icons-vue"
import { useManualRequest, useRequest } from "@hooks"
import { Button, Divider, Message, Typo } from '@pages/ui'
import { defineComponent } from "vue"
import Clear from "./Clear"
import Download from "./Download"

const TIME_FMT = dateTimeFmt()

const _default = defineComponent<{ type: tt4b.backup.Type }>(props => {

    const { data: lastTime, refresh: refreshLastTime } = useRequest(() => getLastBackUp(props.type))

    const { refresh: handleBackup } = useManualRequest(syncData, {
        loadingText: "Doing backup....",
        onSuccess: errorMsg => {
            if (errorMsg) return Message.error(errorMsg)
            Message.success('Successfully!')
            refreshLastTime()
        },
    })

    const { refresh: handleTest } = useManualRequest(checkAuth, {
        loadingText: "Please wait....",
        onSuccess: err => err ? Message.error(err) : Message.success("Valid!"),
    })

    return () => <>
        <Divider />
        <div class='flex gap-3 flex-wrap'>
            <Button type="primary" icon={Operation} onClick={handleTest}>
                {t(msg => msg.button.test)}
            </Button>
            <Clear />
            <Download />
            <Button type="primary" icon={UploadFilled} onClick={handleBackup}>
                {t(msg => msg.option.backup.operation)}
            </Button>
            <Typo v-show={!!lastTime.value} class='ms-2'>
                {t(
                    msg => msg.option.backup.lastTimeTip,
                    { lastTime: (lastTime.value && TIME_FMT.format(lastTime.value)) ?? '' }
                )}
            </Typo>
        </div>
    </>
}, { props: ['type'] })

export default _default