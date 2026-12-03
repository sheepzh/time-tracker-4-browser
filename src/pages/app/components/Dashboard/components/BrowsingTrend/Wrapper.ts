import { EchartsWrapper } from '@hooks'
import type {
    BarSeriesOption, ComposeOption, GridComponentOption, LegendComponentOption, LineSeriesOption,
    TooltipComponentOption
} from 'echarts'

type EcOption = ComposeOption<
    | BarSeriesOption
    | LineSeriesOption
    | GridComponentOption
    | TooltipComponentOption
    | LegendComponentOption
>

type BizOption = {
    rows: DayRow[]
    mode: ViewMode
    weekStart: tt4b.WeekStart
}

export type ViewMode = 'daily' | 'weekly'

export type DayRow = {
    date: string
    focus: number
}

type Point =
    | { kind: 'day' } & DayRow
    | { kind: 'week', days: DayRow[] }

export const DAILY_SPAN = 30
const WEEKLY_SPAN = 26
export const WEEKLY_DAYS = WEEKLY_SPAN * 7

export default class Wrapper extends EchartsWrapper<BizOption, EcOption> {
    protected override generateOption({ rows, mode, weekStart }: BizOption): Awaitable<EcOption> {
        const weekly = mode = 'weekly'
        const pan = weekly ? WEEKLY_SPAN : DAILY_SPAN
        const source = weekly
        return {}
    }
}