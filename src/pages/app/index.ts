/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */

import { initLocale } from "@app/locale"
import { listenMediaSizeChange } from "@hooks"
import { initDarkTheme } from "@pages/util/dark-mode"
import { initApp } from '@pages/util/vue'
import Main from "./Layout"
import installRouter from "./router"
import { injectAppCss } from './styles/index'

async function main() {
    injectAppCss()
    initDarkTheme()
    listenMediaSizeChange()
    await initLocale()
    const app = initApp(Main)
    installRouter(app)

    const el = document.createElement('div')
    document.body.append(el)
    el.id = 'app'
    app.mount(el)
}

main()