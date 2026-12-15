import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { prefetchTabPages } from '@/app/lazyPages'
import { AchievementCelebration } from '@/features/achievements/AchievementCelebration'
import { whenIdle } from '@/lib/idle'
import { BottomNav } from './BottomNav'
import { preloadTabImages } from './preloadTabImages'

/** Moldura das abas principais: conteúdo rolável + navegação inferior. */
export function AppShell() {
  // Com o app parado, já baixa as outras abas: a troca fica instantânea.
  useEffect(() => whenIdle(prefetchTabPages), [])
  // Logo na abertura (sem esperar o ocioso): os mascotes e o selo VS baixam em
  // paralelo com os dados, para aparecerem junto com os cards.
  useEffect(preloadTabImages, [])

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
