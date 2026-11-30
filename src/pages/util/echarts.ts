import {
    BarChart, CustomChart, EffectScatterChart, GaugeChart, LineChart, PieChart, ScatterChart,
} from "echarts/charts"
import {
    AriaComponent, DataZoomComponent, GridComponent, LegendComponent, MarkLineComponent, TitleComponent, ToolboxComponent,
    TooltipComponent, VisualMapComponent,
} from "echarts/components"
import { use } from "echarts/core"
import { CanvasRenderer } from "echarts/renderers"

export { init } from "echarts/core"

export const registerEcharts = () => {
    use([
        CanvasRenderer,
        ToolboxComponent, AriaComponent, GridComponent, TooltipComponent, TitleComponent, VisualMapComponent, LegendComponent,
        DataZoomComponent, MarkLineComponent,
        BarChart, PieChart, LineChart, ScatterChart, EffectScatterChart, CustomChart, GaugeChart,
    ])
}
