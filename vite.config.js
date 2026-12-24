import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const voiceId = env.VITE_ELEVENLABS_VOICE_ID || 'TX3LPaxmHKxFdv7VOQHJ'

  return {
    plugins: [react()],
    server: {
      proxy: {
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