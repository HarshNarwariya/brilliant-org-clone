import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const voiceId = env.VITE_ELEVENLABS_VOICE_ID || 'TX3LPaxmHKxFdv7VOQHJ'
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
          target: 'https://api.elevenlabs.io',
          changeOrigin: true,
          rewrite: () => `/v1/text-to-speech/${voiceId}`,
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              const apiKey = env.VITE_ELEVENLABS_API_KEY
              if (apiKey) {
                proxyReq.setHeader('xi-api-key', apiKey)
              }
            })
          },
        },
      },
    },
  }
})