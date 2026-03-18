import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://habit-tracker-9d5w.onrender.com',
        changeOrigin: true
      }
    }
  }
})
FRONTEND_URL = 'https://habit-tracker-4.vercel.app'
