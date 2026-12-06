import { useEcharts } from '@hooks'
import { defineComponent } from "vue"
import type { TopKRow } from '../types'
import Wrapper from './Wrapper'

const _default = defineComponent<{ rows: TopKRow[] }>(props => {
    const { elRef } = useEcharts(Wrapper, () => props.rows)
    return () => <div ref={elRef} style={{ width: '100%' }} />
})

export default _default