import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Lê .env.local e as variáveis do ambiente (ex.: Vercel), com qualquer prefixo.
  const env = loadEnv(mode, process.cwd(), '')
  // A chave pública VAPID pode vir como VITE_VAPID_PUBLIC_KEY ou
  // VT_VAPID_PUBLIC_KEY (nome usado na Vercel). Só ESTA variável é exposta
  // ao app; as demais VT_* continuam fora do bundle.
  const vapidPublicKey = env.VITE_VAPID_PUBLIC_KEY || env.VT_VAPID_PUBLIC_KEY || ''
  // Versão do app: a fonte única é o "version" do package.json.
  const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }

  return {
    define: {
      'import.meta.env.VITE_VAPID_PUBLIC_KEY': JSON.stringify(vapidPublicKey),
      // Muda a cada build: o cache de dados guardado no aparelho é descartado quando sai uma versão nova.
      __BUILD_ID__: JSON.stringify(Date.now().toString(36)),
      __APP_VERSION__: JSON.stringify(version),
    },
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
        includeAssets: ['favicon.png', 'icons/apple-touch-icon.png'],
        manifest: {
          name: 'DuoFit — Desafio fitness a dois',
          short_name: 'DuoFit',
          description: 'Desafio fitness para casais: placar competitivo, meta cooperativa e diário de treinos.',
          lang: 'pt-BR',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#F7F8FA',
          theme_color: '#F7F8FA',
          icons: [
            { src: '/icons/pwa-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icons/pwa-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        injectManifest: {
          globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
          // Fora do cache offline (baixam na hora): medalhas em alta do card de compartilhar
          // e as artes do tutorial (vistas uma vez, logo após o 1º login).
          globIgnores: ['**/share-*.webp', '**/onboarding-*.webp'],
        },
      }),
    ],
    resolve: {
      // Permite importar com "@/..." em vez de "../../../"
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
  }
})
