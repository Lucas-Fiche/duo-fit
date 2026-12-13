import { Outlet, ScrollRestoration } from 'react-router'

/**
 * Rota raiz, por fora de todas as outras. O ScrollRestoration (issue #4)
 * leva toda navegação nova (abas, links, trocar filtro do Diário) para o
 * topo da página; no "voltar" do celular, devolve a posição em que a
 * pessoa estava naquela tela.
 */
export function RootLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}
