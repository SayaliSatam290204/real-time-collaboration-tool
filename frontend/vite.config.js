import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      // Proxy /api/auth routes
      '/api/auth': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // Proxy /api/collab routes (rooms)
      '/api/collab': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // Proxy /api health check
      '/api/health': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      // Proxy socket.io WebSocket connections
      '/socket.io': {
        target: 'http://localhost:5000',
        ws: true,
        changeOrigin: true,
      },
    },
    hmr: {
      host: 'localhost',
      port: 5174,
      protocol: 'http',
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})
