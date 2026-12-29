import { tN } from '@app/locale'
import { useRemoteValue, useRequest } from '@hooks'
import { Typo } from '@pages/ui'
import { fmtDur } from '@pages/util/time'
import { sum } from '@util/array'
import { defineComponent } from 'vue'
import { queryAll } from './common'
import { useRecord } from './context'

const Summary = defineComponent<{}>(() => {
    const { filter } = useRecord()
    const remote = useRemoteValue()
    const { data } = useRequest(async () => {
        const rows = await queryAll(filter, remote.value)
        const visit = sum(rows.map(r => r.time))
        const focus = sum(rows.map(r => r.focus))
        return { visit, focus }
    }, { defaultValue: { visit: 0, focus: 0 } })
    return () => <Typo class='truncate'>
        {tN(msg => msg.record.total, {
            visit: <Typo class='font-semibold'>{data.value.visit}</Typo>,
            focus: <Typo class='font-semibold'>{fmtDur(data.value.focus, { format: filter.timeFormat })}</Typo>,
        })}
    </Typo>
})

export default Summary