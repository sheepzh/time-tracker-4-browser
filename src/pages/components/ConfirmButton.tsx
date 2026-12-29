import { t } from '@i18n'
import messages from '@i18n/message/common/operation'
import { Button, type ButtonProps } from '@pages/ui'
import { ElMessageBox, ElPopconfirm } from 'element-plus'
import type { FunctionalComponent } from 'vue'

type Props = {
    type?: 'popover' | 'message-box'
    confirmText?: string
    buttonText?: string
    buttonProps: ButtonProps
    visible?: boolean
    onConfirm?: NoArgCallback
}

const ConfirmButton: FunctionalComponent<Props> = (props, { attrs }) => {
    const { visible = true } = props
    if (!visible) return null

    const {
        type = 'popover',
        onConfirm,
        buttonText = '', buttonProps,
        confirmText = t(messages, { key: msg => msg.confirmMsg }),
    } = props
    if (type === 'message-box') {
        const handleClick = () => ElMessageBox.confirm(confirmText, {
            confirmButtonText: buttonText,
            confirmButtonType: buttonProps.type,
        }).then(onConfirm).catch(() => { })

        return (
            <Button  {...attrs} {...buttonProps} onClick={handleClick}>
                {buttonText}
            </Button>
        )
    }

    return (
        <ElPopconfirm
            title={confirmText}
            onConfirm={onConfirm}
            confirmButtonText={buttonText}
            confirmButtonType={buttonProps.type}
            v-slots={{
                reference: () => (
                    <Button  {...attrs} {...buttonProps}>
                        {buttonText}
                    </Button>
                ),
            }}
        />
    )
}
ConfirmButton.props = ['type', 'confirmText', 'buttonText', 'buttonProps', 'visible', 'onConfirm'] satisfies (keyof Props)[]

export default ConfirmButton