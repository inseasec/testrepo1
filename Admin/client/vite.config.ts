import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: ['react-redux', '@reduxjs/toolkit'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5174,
    strictPort: true,
    // Keep dev server local-only (so Vite doesn't print LAN "Network" URLs).
    allowedHosts: true,
    proxy: {
      // Make uploaded media (served by Spring) work in Vite dev.
      // Backend serves these via FileConfig: /OrgData/**, /images/**, /videos/**, etc.
      '/api': { target: 'http://localhost:8114', changeOrigin: true },
      '/OrgData': { target: 'http://localhost:8114', changeOrigin: true },
      '/images': { target: 'http://localhost:8114', changeOrigin: true },
      '/videos': { target: 'http://localhost:8114', changeOrigin: true },
      '/accounts': { target: 'http://localhost:8114', changeOrigin: true },
      '/Careers': { target: 'http://localhost:8114', changeOrigin: true },
    },
  },
})
