import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { prefetchTabPages } from '@/app/lazyPages'
import { AchievementCelebration } from '@/features/achievements/AchievementCelebration'
import { whenIdle } from '@/lib/idle'
import { BottomNav } from './BottomNav'

/** Moldura das abas principais: conteúdo rolável + navegação inferior. */
export function AppShell() {
  // Com o app parado, já baixa as outras abas: a troca fica instantânea.
  useEffect(() => whenIdle(prefetchTabPages), [])

  return (
    <>
      {/* Espaço para o conteúdo não ficar atrás da navegação fixa */}
      <div className="mx-auto min-h-dvh max-w-md pb-nav-clearance">
        <Outlet />
      </div>
      <BottomNav />
      {/* Comemoração de conquista nova, por cima de qualquer aba. */}
      <AchievementCelebration />
    </>
  )
}
