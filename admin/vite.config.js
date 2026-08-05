import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // QUAN TRONG: admin duoc serve duoi duong dan /admin (khong phai root "/"),
  // neu thieu dong nay thi asset build ra se tro sai duong dan khi len production.
  base: '/admin/',
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5210',
        changeOrigin: true,
      }
    }
  }
})
