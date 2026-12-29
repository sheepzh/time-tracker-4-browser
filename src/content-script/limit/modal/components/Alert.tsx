import { getIconUrl } from "@api/chrome/runtime"
import { t } from "@cs/locale"
import { useXsState } from "@hooks"
import { Box, Flex } from '@pages/components'
import { Img } from '@pages/ui'
import { defineComponent } from "vue"

type Props = {
    prompt?: string
}

const _default = defineComponent<Props>((props, ctx) => {
    const isXs = useXsState()

    return () => (
        <Flex marginBottom={50} column align='center'>
            <Flex as='h2' align='center' lineHeight='2em' gap='.4em'>
                <Img src={getIconUrl()} class='size-[1.4em]' />
                <span class='uppercase'>{t(msg => msg.meta.name)}</span>
            </Flex>
            <Box
                data-testid="prompt"
                fontSize={`${isXs.value ? 1 : 2.7}em`}
                maxWidth={`${isXs.value ? 80 : 50}vw`}
                marginBlock={`${isXs.value ? .3 : .67}em`}
            >
                {ctx.slots.default?.() ?? props.prompt ?? ''}
            </Box>
        </Flex>
    )
}, { props: ['prompt'] })

export default _default