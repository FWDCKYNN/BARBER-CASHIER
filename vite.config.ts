import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// base './' agar bisa di-host di GitHub Pages (subfolder repo)
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/barber.svg'],
      manifest: {
        name: 'Barber Cashier',
        short_name: 'BarberPOS',
        lang: 'id',
        description: 'Kasir dan pencatatan keuangan barber.',
        theme_color: '#111111',
        background_color: '#f5f5f5',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [{ src: './icons/barber.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,webmanifest}'] },
    }),
  ],
})
