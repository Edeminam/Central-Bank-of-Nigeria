import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The CBN public API does not send CORS headers, so in development and preview
// the /api/* calls are proxied to www.cbn.gov.ng. In production, serve the site
// behind the same proxy (or on the cbn.gov.ng origin). Without it the app falls
// back to the bundled data snapshot in src/data.
const proxy = {
  '/api': {
    target: 'https://www.cbn.gov.ng',
    changeOrigin: true,
    secure: true,
  },
}

export default defineConfig({
  plugins: [react()],
  server: { proxy },
  preview: { proxy },
})
