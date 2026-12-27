/// <reference lib="webworker" />
/**
 * Service worker do DuoFit.
 *
 * - Guarda os arquivos do app em cache (abre rápido e funciona com rede ruim).
 * - Guarda as fotos do Feed e de perfil depois da 1ª vez (abrem na hora).
 * - Guarda as fontes do Google (o app abre com a fonte certa, até offline).
 * - Recebe as notificações push e mostra no celular.
 * - Ao tocar na notificação, abre (ou foca) o app na tela certa.
 *
 * O vite-plugin-pwa compila este arquivo e injeta a lista de arquivos do
 * build em `self.__WB_MANIFEST`.
 */
import { clientsClaim } from 'workbox-core'
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'
import { ExpirationPlugin } from 'workbox-expiration'
import { CacheFirst, StaleWhileRevalidate } from 'workbox-strategies'
import { isStoragePhotoUrl, PHOTO_CACHE_NAME, photoCacheKey } from './lib/photoCache'

declare const self: ServiceWorkerGlobalScope

// --- Cache do app -------------------------------------------------------
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
// SPA: qualquer rota abre o index.html (o React Router resolve o resto).
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html')))

// --- Fotos (Feed e perfil) ----------------------------------------------
// Cada foto tem nome único e nunca muda (uma foto nova = arquivo novo), então
// dá para usar "cache primeiro": depois da 1ª vez, abre do aparelho, sem rede.
// - A chave ignora o ?token= do link assinado (ver photoCacheKey).
// - Só guarda respostas 200 com CORS (o <img> usa crossOrigin="anonymous");
//   respostas "opacas" (sem CORS) ocupariam vários MB cada na cota do Chrome.
// - Até 200 fotos por 30 dias; as mais antigas saem sozinhas.
// - O app apaga esse cache ao sair da conta (clearPhotoCache).
registerRoute(
  ({ request, url }) => request.destination === 'image' && isStoragePhotoUrl(url),
  new CacheFirst({
    cacheName: PHOTO_CACHE_NAME,
    plugins: [
      { cacheKeyWillBeUsed: async ({ request }) => photoCacheKey(request.url) },
      new CacheableResponsePlugin({ statuses: [200] }),
      new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 30 * 24 * 60 * 60, purgeOnQuotaError: true }),
    ],
  }),
)

// --- Fontes do Google -----------------------------------------------------
// O CSS (fonts.googleapis.com) pode mudar: usa o do cache e atualiza por trás.
// Os arquivos das fontes (fonts.gstatic.com) têm URL versionada e nunca mudam:
// cache primeiro, por 1 ano. O CSS vem sem CORS (resposta "opaca", status 0).
registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com',
  new StaleWhileRevalidate({
    cacheName: 'google-fonts-css',
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  }),
)
registerRoute(
  ({ url }) => url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: 'google-fonts-files',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 30, maxAgeSeconds: 365 * 24 * 60 * 60, purgeOnQuotaError: true }),
    ],
  }),
)

// Atualização automática: a versão nova assume assim que é instalada.
self.skipWaiting()
clientsClaim()

// --- Notificações push --------------------------------------------------
type PushMessage = { title: string; body: string; url: string; tag: string }

self.addEventListener('push', (event) => {
  // Push sem conteúdo ou fora do formato: mostra um aviso padrão.
  let message: PushMessage = { title: 'DuoFit', body: 'Tem novidade no seu desafio.', url: '/', tag: 'duofit' }
  try {
    message = { ...message, ...(event.data?.json() as Partial<PushMessage>) }
  } catch {
    message.body = event.data?.text() || message.body
  }

  // Os navegadores exigem mostrar uma notificação para cada push recebido.
  event.waitUntil(
    self.registration.showNotification(message.title, {
      body: message.body,
      tag: message.tag, // mesma tag substitui a anterior em vez de empilhar
      icon: '/icons/pwa-192.png',
      badge: '/icons/pwa-192.png',
      data: { url: message.url },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL((event.notification.data as { url?: string })?.url ?? '/', self.location.origin).href

  event.waitUntil(
    (async () => {
      // Se o app já estiver aberto, reaproveita a janela; senão abre uma nova.
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const existing = windows.find((client) => client.url.startsWith(self.location.origin))
      if (existing) {
        await existing.focus()
        await existing.navigate(url)
        return
      }
      await self.clients.openWindow(url)
    })(),
  )
})
