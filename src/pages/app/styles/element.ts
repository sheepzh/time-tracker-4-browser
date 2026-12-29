import { injectGlobal } from '@emotion/css'

export const injectElementCss = () => {
    injectGlobal`
        // Fix select-v2
        .el-vl__window.el-select-dropdown__list {
            direction: unset !important;
        }
    `
}