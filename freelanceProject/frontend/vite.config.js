import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // 🔄 Proxy pour rediriger les appels API vers le backend Spring Boot
    proxy: {
      '/api': {
        target: 'http://localhost:8081',  // ← Port de votre backend
        changeOrigin: true,
        secure: false,
      }
    },
    // 🔥 Configuration HMR pour éviter les erreurs WebSocket
    hmr: {
      protocol: 'ws',
      host: 'localhost',
      port: 5173,
    }
  }
})