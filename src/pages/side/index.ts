/**
 * Copyright (c) 2021 Hengyang Zhang
 *
 * This software is released under the MIT License.
 * https://opensource.org/licenses/MIT
 */
import { initDarkTheme } from "@pages/util/dark-mode"
import { initApp } from '@pages/util/vue'
import { initLocale } from "@side/locale"
import Main from "./Layout"
import { injectGlobalCss } from './style'

async function main() {
    initDarkTheme()
    injectGlobalCss()
    initLocale()
    const app = initApp(Main)

    const el = document.createElement('div')
    document.body.append(el)
    el.id = 'app'
    el.style.height = '100%'
    el.style.overflow = 'hidden'
    app.mount(el)
}

main()
