import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // Service worker próprio (src/sw.ts): cache do app + notificações push.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      // O service worker se atualiza sozinho quando sai uma versão nova.
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'DuoFit — Desafio fitness a dois',
        short_name: 'DuoFit',
        description: 'Desafio fitness para casais: placar X1, meta cooperativa e diário de treinos.',
        lang: 'pt-BR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F8F9FA',
        theme_color: '#F8F9FA',
        icons: [
          { src: '/icons/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
    }),
  ],
  resolve: {
    // Permite importar com "@/..." em vez de "../../../"
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
})
