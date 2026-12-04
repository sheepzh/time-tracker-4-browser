import { useEcharts } from '@hooks'
import { useDarkMode } from "@popup/context"
import { defineComponent, toRef } from "vue"
import type { PercentageResult } from '../types'
import Wrapper from "./Wrapper"

const Cate = defineComponent<{ value: PercentageResult }>(props => {
    const { darkMode } = useDarkMode()
    const value = toRef(props, 'value')
    const { elRef } = useEcharts(Wrapper, value, { deps: darkMode })

    return () => <div ref={elRef} style={{ width: '100%', height: '100%' }} />
}, { props: ['value'] })

export default Cate