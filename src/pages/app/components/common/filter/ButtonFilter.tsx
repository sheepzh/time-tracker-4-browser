/**
 * Copyright (c) 2022 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { type I18nKey, t } from '@app/locale'
import { Button, type ButtonProps } from '@pages/ui'
import type { FunctionalComponent } from "vue"

type Props = Pick<ButtonProps, 'icon' | 'type' | 'onClick' | 'effect'> & {
    text: I18nKey
}

export const ButtonFilter: FunctionalComponent<Props> = ({ text, ...props }) =>
    <Button
        {...props}
        labelClass='max-md:hidden!'
        class='max-md:rounded-[100vh]! max-md:p-2!'
    >
        {t(text)}
    </Button>
ButtonFilter.props = ['effect', 'icon', 'onClick', 'text', 'type']