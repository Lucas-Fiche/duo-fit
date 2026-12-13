import { Outlet } from 'react-router'
import { BottomNav } from './BottomNav'

/** Moldura das abas principais: conteúdo rolável + navegação inferior. */
export function AppShell() {
  return (
    <>
      {/* pb-28 = espaço para o conteúdo não ficar atrás da navegação fixa */}
      <div className="mx-auto min-h-dvh max-w-md pb-28">
        <Outlet />
      </div>
      <BottomNav />
    </>
  )
}
