/**
 * main.ts
 *
 * Bootstraps Vuetify and other plugins then mounts the App`
 */

// Encrypted localStorage/sessionStorage (must run before stores/router)
import '@/utils/secureStorage'

// Composables
import { createApp } from 'vue'

// Plugins
import { registerPlugins } from '@/plugins'

// Components
import App from './App.vue'

// Styles
import 'unfonts.css'
import '@/styles/serc-display.css'

const app = createApp(App)

registerPlugins(app)

app.mount('#app')
