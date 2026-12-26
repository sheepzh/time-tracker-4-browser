import { createTab } from '@api/chrome/tab'
import { Coffee } from '@pages/icons'
import { Icon, Tooltip } from '@pages/ui'
import { locale } from '@popup/locale'
import { BUY_ME_A_COFFEE_PAGE, DONATION_PAGE } from '@util/constant/url'
import { FunctionalComponent } from 'vue'

const Donation: FunctionalComponent<{}> = () => {
    const [content, url] = locale === 'zh_CN'
        ? ['请他喝杯咖啡~', DONATION_PAGE]
        : ['Support the developer', BUY_ME_A_COFFEE_PAGE]

    return (
        <Tooltip content={content} placement="bottom" >
            <div class='flex cursor-pointer' onClick={() => createTab(url)}>
                <Icon class='text-base text-fg-strong'>
                    <Coffee />
                </Icon>
            </div>
        </Tooltip >
    )
}

export default Donation