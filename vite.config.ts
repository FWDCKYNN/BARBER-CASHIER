import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' agar bisa di-host di GitHub Pages (subfolder repo)
export default defineConfig({
  base: './',
  plugins: [react()],
})