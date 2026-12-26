import { ArrowLeft, ArrowRight, DArrowLeft, DArrowRight } from "@element-plus/icons-vue"
import { Icon } from '@pages/ui'
import { isRtl } from "@util/document"
import { type PaginationProps } from "element-plus"

export const getDatePickerIconSlots = () => {
    const rtl = isRtl()
    if (!rtl) return {}
    return {
        "prev-month": () => <Icon><ArrowRight /></Icon>,
        "prev-year": () => <Icon><DArrowRight /></Icon>,
        "next-month": () => <Icon><ArrowLeft /></Icon>,
        "next-year": () => <Icon><DArrowLeft /></Icon>,
    }
}

type PaginationIcons = Partial<Pick<PaginationProps, 'prevIcon' | 'nextIcon'>>
export const getPaginationIconProps = (): PaginationIcons => isRtl() ? {
    prevIcon: <Icon><ArrowRight /></Icon>,
    nextIcon: <Icon><ArrowLeft /></Icon>,
} : {}