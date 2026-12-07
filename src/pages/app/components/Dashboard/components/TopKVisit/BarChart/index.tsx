import { useEcharts } from '@hooks'
import { defineComponent } from 'vue'
import type { TopKRow } from '../types'
import { Wrapper } from './Wrapper'

const BarChart = defineComponent<{ rows: TopKRow[] }>(props => {
    const { elRef } = useEcharts(Wrapper, () => props.rows)
    return () => <div ref={elRef} style={{ width: '100%', height: '100%' }} />
}, { props: ['rows'] })

export default BarChart