import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// During dev, the Vite server proxies any request starting with /api to
// the Express backend. That means the frontend can call `/api/...` and
// the browser sees a same-origin request — no CORS or base-URL juggling
// needed in dev. In production on Vercel, set VITE_API_BASE_URL to your
// Render URL and the api.js client will hit it directly.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
  },
})
