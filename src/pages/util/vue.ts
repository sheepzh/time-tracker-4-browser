import { LoadingDirective } from '@pages/ui'
import { createApp, type Component } from 'vue'

export const initApp = (root: Component) => {
    const app = createApp(root)
    app.directive('loading', LoadingDirective)
    return app
}