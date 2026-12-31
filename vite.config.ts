import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['favicon.svg', 'images/products/*.svg', 'icons/icon-180.png'],
      manifest: {
        id: '/',
        name: 'Jhola Ghar',
        short_name: 'Jhola Ghar',
        description: 'Bags for school, work, parties and casual use in the Kathmandu Valley.',
        lang: 'en',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        // Match --primary and --background in src/index.css.
        theme_color: '#115E59',
        background_color: '#F8FAFC',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Work offline from the first visit, and use a new version as soon as it is ready.
        skipWaiting: true,
        clientsClaim: true,
        navigateFallbackDenylist: [/^\/api\//],
        // Only public shop photos are saved here. Accounts, orders and payments never are.
        // src/features/catalog/data/savedCatalogue.ts fills this cache.
        runtimeCaching: [
          {
            urlPattern: /\/storage\/v1\/object\/public\/product-images\//,
            handler: 'CacheFirst',
            options: { cacheName: 'product-photos', cacheableResponse: { statuses: [200] } },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
