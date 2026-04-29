import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    // Keep dev server local-only (so Vite doesn't print LAN "Network" URLs).
    allowedHosts:true,
    proxy: {
      // User backend API
      '/api': { target: 'http://localhost:8014', changeOrigin: true },
      '/accounts': { target: 'http://localhost:8014', changeOrigin: true },
      '/applyfor': { target: 'http://localhost:8014', changeOrigin: true },
      '/careers': { target: 'http://localhost:8014', changeOrigin: true },
      '/invoice': { target: 'http://localhost:8014', changeOrigin: true },
      '/payment': { target: 'http://localhost:8014', changeOrigin: true },

      // Media / uploaded assets served by the admin/media backend
      '/OrgData': { target: 'http://localhost:8114', changeOrigin: true },
      '/images': { target: 'http://localhost:8114', changeOrigin: true },
      '/videos': { target: 'http://localhost:8114', changeOrigin: true },
      '/Careers': { target: 'http://localhost:8114', changeOrigin: true },
    },
  },
})
