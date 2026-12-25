import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const widgetProxyTarget =
    env.VITE_WIDGET_PROXY_TARGET?.trim() || 'http://127.0.0.1:5050'

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/widgets': {
          target: widgetProxyTarget,
          changeOrigin: true,
        },
        '/sounds': {
          target: widgetProxyTarget,
          changeOrigin: true,
        },
        '/api/tts': {
          target: widgetProxyTarget,
          changeOrigin: true,
        },
      },
    },
  }
})