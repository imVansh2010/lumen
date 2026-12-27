import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import vercel from './vercel.json'

// The preview sends the live site's security headers, so that anything they block shows up here.
const headers = Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value]))

export default defineConfig({
  // Relative base so one build works at any mount point: Vercel serves the site
  // from the domain root, while GitHub Pages serves it from the /lumen/ subpath.
  // Absolute base '/lumen/' 404s every asset on Vercel; '/' 404s them on Pages.
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: { input: { main: 'index.html', privacy: 'privacy.html' } },
  },
  preview: { headers },
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
})
