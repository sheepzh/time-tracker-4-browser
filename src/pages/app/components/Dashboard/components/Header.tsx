import { sendMsg2Runtime } from '@api/sw/common'
import { t } from '@app/locale'
import { Share } from '@element-plus/icons-vue'
import { useDayOffset, useRequest } from '@hooks'
import { dateFmt } from '@i18n'
import { Typo } from '@pages/ui'
import { Button } from '@pages/ui/Button'
import { StatDay } from '@util/day'
import { computed, defineComponent } from 'vue'

const Header = defineComponent<{ onShare?: NoArgCallback }>(props => {
    const { today, dayStart } = useDayOffset()
    const { data: installedTs } = useRequest(() => sendMsg2Runtime('meta.installTs'))
    const range = computed(() => {
        const ts = installedTs.value
        if (!ts) return today.value.rangeTo(0)
        return StatDay.of(new Date(ts), dayStart.value).rangeTo(today.value)
    })

    const fmt = dateFmt({ month: 'short', year: 'numeric', day: 'numeric' })
    return () => (
        <div class='flex justify-between'>
            <div class='flex gap-2.5 items-center px-1.5'>
                <div class='text-2xl font-bold text-fg'>
                    {t(msg => msg.menu.dashboard)}
                </div>
                <Typo class='text-info'>
                    {range.value.format(fmt)}
                </Typo>
            </div>
            <Button onClick={props.onShare} shape='circle' icon={Share} />
        </div>
    )
}, { props: ['onShare'] })

export default Header