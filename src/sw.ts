/// <reference lib="webworker" />
/**
 * Service worker do DuoFit.
 *
 * - Guarda os arquivos do app em cache (abre rápido e funciona com rede ruim).
 * - Recebe as notificações push e mostra no celular.
 * - Ao tocar na notificação, abre (ou foca) o app na tela certa.
 *
 * O vite-plugin-pwa compila este arquivo e injeta a lista de arquivos do
 * build em `self.__WB_MANIFEST`.
 */
import { clientsClaim } from 'workbox-core'
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

declare const self: ServiceWorkerGlobalScope

// --- Cache do app -------------------------------------------------------
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
// SPA: qualquer rota abre o index.html (o React Router resolve o resto).
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html')))

// Atualização automática: a versão nova assume assim que é instalada.
self.skipWaiting()
clientsClaim()

// --- Notificações push --------------------------------------------------
type PushMessage = { title: string; body: string; url: string; tag: string }

self.addEventListener('push', (event) => {
  let message: PushMessage
  try {
    message = event.data?.json() as PushMessage
  } catch {
    message = { title: 'DuoFit', body: event.data?.text() ?? '', url: '/', tag: 'duofit' }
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
