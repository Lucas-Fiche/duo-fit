import { Outlet, ScrollRestoration, useNavigation } from 'react-router'
import { EnvBadge } from '@/components/layout/EnvBadge'
import { ToastHost } from '@/components/layout/ToastHost'

/**
 * Rota raiz, por fora de todas as outras. O ScrollRestoration (issue #4)
 * leva toda navegação nova (abas, links, trocar filtro do Diário) para o
 * topo da página; no "voltar" do celular, devolve a posição em que a
 * pessoa estava naquela tela.
 */
export function RootLayout() {
  // "loading" = a próxima tela ainda está sendo baixada (rede lenta).
  const isNavigating = useNavigation().state === 'loading'

  return (
    <>
      {isNavigating && (
        // Barrinha no topo: só aparece se a espera passar de 150ms, para não piscar.
        <div
          role="progressbar"
          aria-label="Carregando a tela"
          className="nav-progress fixed inset-x-0 top-0 z-50 h-1 bg-primary"
        />
      )}
      <Outlet />
      {/* Avisos curtos de showToast(), por cima de qualquer tela. */}
      <ToastHost />
      {/* Etiqueta "DEV" no ambiente de testes (some em produção). */}
      <EnvBadge />
      <ScrollRestoration />
    </>
  )
}
