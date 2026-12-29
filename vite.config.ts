import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'OFFICE_')
  const backend = (env.OFFICE_BACKEND_URL || 'http://192.168.1.14:8000').replace(/\/+$/, '')
  const apiKey = env.OFFICE_API_KEY?.trim()

  return {
    plugins: [react()],
    define: {
      'import.meta.env.VITE_API_URL': JSON.stringify(apiKey ? '/api' : backend + '/api'),
      'import.meta.env.VITE_STORAGE_URL': JSON.stringify(backend + '/storage/'),
    },
    // Only the Vite server sends the key, never the browser or image requests.
    server: {
      proxy: apiKey ? {
        '^/api/(register|login|user|logout)$': {
          target: backend,
          changeOrigin: true,
        },
        '^/api/((?:cities|offices)(?:/[0-9]+)?|city/[^/?]+|office/[^/?]+|booking-transaction|check-booking)(\\?.*)?$': {
          target: backend,
          changeOrigin: true,
          headers: { 'X-API-Key': apiKey },
        },
      } : undefined,
    },
  }
})
