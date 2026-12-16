import { injectGlobal } from '@emotion/css'
import '@pages/element-ui/dark-theme.css'
import { injectEchartsCss } from '@pages/styles/echarts'
import '@pages/ui/index.css'
import { injectElementCss } from './element'

export const injectAppCss = () => {
    injectEchartsCss()
    injectElementCss()

    injectGlobal`
        :root {
            --el-menu-item-height: 48px;
            --el-menu-active-color: var(--el-menu-text-color);
            --el-menu-bg-color: #1d222d;
            --el-menu-text-color: #c1c6c8;
            --el-menu-hover-bg-color: #262f3e;
            --el-indicator-value-1: var(--echarts-series-color-1);
            --el-indicator-value-2: #a93cbc;
        }

        html[data-theme='dark'] {
            --el-indicator-value-2: #b36bff;
        }

        body {
            height: 100vh;
            margin: 0;
            text-rendering: optimizeLegibility;
            font-family:
                "Helvetica Neue", Helvetica, Arial,
                "Segoe UI", "Roboto",
                "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei",
                sans-serif;
        }
    `
}