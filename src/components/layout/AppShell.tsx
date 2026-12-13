import { Outlet } from 'react-router'
import { BottomNav } from './BottomNav'

/** Moldura das abas principais: conteúdo rolável + navegação inferior. */
export function AppShell() {
  return (
    <>
      {/* Espaço para o conteúdo não ficar atrás da navegação fixa */}
      <div className="mx-auto min-h-dvh max-w-md pb-nav-clearance">
        <Outlet />
      </div>
      <BottomNav />
    </>
  )
}
