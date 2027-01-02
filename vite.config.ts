import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import vercel from './vercel.json' with { type: 'json' }

// The preview sends the live site's security headers, so that anything they block shows up here.
const headers = Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value]))

export default defineConfig({
  plugins: [react()],
  build: {
    // Schools keep computers and tablets for a long time, so this goes further back than the default.
    target: ['es2020', 'chrome87', 'edge88', 'firefox78', 'safari14'],
    rollupOptions: { input: { main: 'index.html', privacy: 'privacy.html', notFound: '404.html' } },
  },
  preview: { headers },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
})
