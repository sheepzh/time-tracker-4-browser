import { injectGlobal } from '@emotion/css'

export const injectEchartsCss = () => {
    injectGlobal`
        :root {
            --echarts-series-color-1: #e5397b;
            --echarts-series-color-2: #0891b3;
            --echarts-series-color-3: #d97706;
            --echarts-series-color-4: #7c3aed;
            --echarts-series-color-5: #3b5bdb;
            --echarts-series-color-6: #ea580c;
            --echarts-series-color-7: #65a30d;
            --echarts-series-color-other: #c7cbd1;

            --echarts-step-color-1: var(--echarts-series-color-5);
            --echarts-step-color-2: var(--echarts-series-color-2);

            --echarts-compare-color-1: var(--echarts-series-color-2);
            --echarts-compare-color-2: var(--echarts-series-color-1);

            --echarts-increase-color: #059669;
            --echarts-decrease-color: #dc2626;
            --echarts-pie-border-color: var(--el-bg-color-overlay, #fff);
            --echarts-axis-pointer-color: rgba(0, 0, 0, 0.05);
            --echarts-axis-split-color: rgba(0, 0, 0, 0.07);

            --echarts-heat-0: #f3a6c3;
            --echarts-heat-1: #ec6f9f;
            --echarts-heat-2: #e0447f;
            --echarts-heat-3: #c2185b;
            --echarts-heat-4: #9c1450;
            --echarts-heat-5: #7a0f42;
            --echarts-heat-na: #eceef2;
            --echarts-heat-border: rgba(20, 22, 30, 0.14);
            --echarts-scroll-thumb: rgba(20, 22, 30, 0.26);
        }

        html[data-theme='dark']:root {
            --echarts-series-color-1: #f72585;
            --echarts-series-color-2: #00c5c9;
            --echarts-series-color-3: #ffd600;
            --echarts-series-color-4: #b36bff;
            --echarts-series-color-5: #6d8dff;| 'style'
            --echarts-series-color-6: #ff7a45;
            --echarts-series-color-7: #a3e635;
            --echarts-series-color-other: #94a3b8;

            --echarts-increase-color: #2ee06e;
            --echarts-decrease-color: #ff6b6b;
            --echarts-pie-border-color: var(--el-bg-color-overlay, #1d1e1f);
            --echarts-axis-pointer-color: rgba(255, 255, 255, 0.06);
            --echarts-axis-split-color: rgba(255, 255, 255, 0.08);

            --echarts-heat-0: #55283f;
            --echarts-heat-1: #7e2b57;
            --echarts-heat-2: #a83470;
            --echarts-heat-3: #d63d8b;
            --echarts-heat-4: #ff4d8d;
            --echarts-heat-5: #ff8ab5;
            --echarts-heat-na: #2a2d34;
            --echarts-heat-border: rgba(255, 255, 255, 0.09);
            --echarts-scroll-thumb: rgba(255, 255, 255, 0.28);
        }
    `
}