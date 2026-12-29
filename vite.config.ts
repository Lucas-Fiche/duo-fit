import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv, type Plugin } from 'vite'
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
  // Ambiente de desenvolvimento (Preview da Vercel, branch develop): outro nome,
  // ícones com a etiqueta "DEV" e barra dourada, para nunca confundir com produção.
  // Sem a variável, o build é de produção.
  const isDevEnv = env.VITE_APP_ENV === 'development'
  const devLogin = isDevLoginEnabled(env)
  const icons = isDevEnv ? '/icons/dev' : '/icons'
  const themeColor = isDevEnv ? '#F2A900' : '#F7F8FA'

  return {
    define: {
      'import.meta.env.VITE_VAPID_PUBLIC_KEY': JSON.stringify(vapidPublicKey),
      // Muda a cada build: o cache de dados guardado no aparelho é descartado quando sai uma versão nova.
      __BUILD_ID__: JSON.stringify(Date.now().toString(36)),
      __APP_VERSION__: JSON.stringify(version),
      __DEV_LOGIN__: JSON.stringify(devLogin),
    },
    plugins: [
      react(),
      tailwindcss(),
      isDevEnv && devEnvHtml(themeColor),
      VitePWA({
        // Service worker próprio (src/sw.ts): cache do app + notificações push.
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.ts',
        // O service worker se atualiza sozinho quando sai uma versão nova.
        registerType: 'autoUpdate',
        // Os ícones entram no cache pelas regras do injectManifest, abaixo.
        includeManifestIcons: false,
        includeAssets: isDevEnv ? ['icons/dev/favicon.png', 'icons/dev/apple-touch-icon.png'] : ['favicon.png', 'icons/apple-touch-icon.png'],
        manifest: {
          name: isDevEnv ? 'DuoFit Dev (testes)' : 'DuoFit — Desafio fitness a dois',
          short_name: isDevEnv ? 'DuoFit Dev' : 'DuoFit',
          description: 'Desafio fitness para casais: placar competitivo, meta cooperativa e diário de treinos.',
          lang: 'pt-BR',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          orientation: 'portrait',
          background_color: '#F7F8FA',
          theme_color: themeColor,
          icons: [
            { src: `${icons}/pwa-192.png`, sizes: '192x192', type: 'image/png' },
            { src: `${icons}/pwa-512.png`, sizes: '512x512', type: 'image/png' },
            { src: `${icons}/maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        injectManifest: {
          globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'],
          // Fora do cache offline (baixam na hora): medalhas em alta do card de compartilhar
          // e as artes do tutorial (vistas uma vez, logo após o 1º login).
          // Também ficam fora os ícones de 512px (só o sistema os usa, ao instalar) e os do outro ambiente.
          globIgnores: ['**/share-*.webp', '**/onboarding-*.webp', 'icons/**/*-512.png', isDevEnv ? 'icons/*.png' : 'icons/dev/**'],
        },
      }),
    ],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              // Bibliotecas da abertura num arquivo próprio: o nome dele só muda quando uma delas é
              // atualizada, então uma versão nova do app baixa só o nosso código (~1/4 do total).
              // A de gráficos não entra: vem com a aba Evolução.
              {
                name: 'vendor',
                test: /node_modules[\\/](react|react-dom|scheduler|react-router|cookie|@supabase|@tanstack|iceberg-js|tslib)[\\/]/,
              },
            ],
          },
        },
      },
    },
    resolve: {
      // Permite importar com "@/..." em vez de "../../../"
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
  }
})

/**
 * Acesso rápido às contas de teste no login. As três travas valem juntas: ambiente de
 * testes, chave ligada e Supabase igual ao de dev informado. É decidido aqui, e não no
 * app, para o build de produção nem gerar o arquivo com as contas. Em dev, o log do
 * build diz se ligou ou o que faltou (só o nome da variável, nunca o valor).
 */
function isDevLoginEnabled(env: Record<string, string>): boolean {
  if (env.VITE_APP_ENV !== 'development') return false
  // Espaço ou "/" sobrando no fim, comuns ao colar no painel, não mudam o endereço.
  const cleanUrl = (value = '') => value.trim().replace(/\/+$/, '')
  const devUrl = cleanUrl(env.VITE_DEV_SUPABASE_URL)

  let problem = ''
  if (env.VITE_ENABLE_DEV_LOGIN?.trim() !== 'true') problem = 'VITE_ENABLE_DEV_LOGIN não chegou ou não é "true"'
  else if (!devUrl) problem = 'VITE_DEV_SUPABASE_URL não chegou'
  else if (devUrl !== cleanUrl(env.VITE_SUPABASE_URL)) problem = 'VITE_DEV_SUPABASE_URL é diferente de VITE_SUPABASE_URL'

  console.log(`[DuoFit Dev] Acesso rápido: ${problem ? `DESLIGADO (${problem})` : 'ligado'}`)
  return !problem
}

/** No ambiente de dev, troca título, favicon, ícone do iPhone e cor da barra no index.html. */
function devEnvHtml(themeColor: string): Plugin {
  return {
    name: 'duofit-dev-env-html',
    transformIndexHtml: (html) =>
      html
        .replace('<title>DuoFit</title>', '<title>DuoFit Dev</title>')
        .replace('content="#F7F8FA"', `content="${themeColor}"`)
        .replace('href="/favicon.png"', 'href="/icons/dev/favicon.png"')
        .replace('href="/icons/apple-touch-icon.png"', 'href="/icons/dev/apple-touch-icon.png"'),
  }
}
