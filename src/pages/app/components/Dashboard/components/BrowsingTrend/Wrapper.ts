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

export const DAILY_SPAN = 30
const WEEKLY_SPAN = 26
export const WEEKLY_DAYS = WEEKLY_SPAN * 7

export default class Wrapper extends EchartsWrapper<BizOption, EcOption> {
    protected override generateOption(biz: BizOption): Awaitable<EcOption> {
        return {}
    }
}