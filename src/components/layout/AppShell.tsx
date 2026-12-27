import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { useChallenge } from '@/contexts/ChallengeContext'
import { AchievementCelebration } from '@/features/achievements/AchievementCelebration'
import { usePrefetchTabData } from '@/hooks/usePrefetchTabData'
import { BottomNav } from './BottomNav'
import { preloadTabImages } from './preloadTabImages'

/** Moldura das abas principais: conteúdo rolável + navegação inferior. */
export function AppShell() {
  const { challenge } = useChallenge()
  // Com o app parado, já baixa o código e os dados das outras abas: a troca fica instantânea.
  usePrefetchTabData()
  // Logo na abertura (sem esperar o ocioso): os mascotes e o selo VS baixam em
  // paralelo com os dados, para aparecerem junto com os cards.
  useEffect(() => preloadTabImages(challenge.teams), [challenge.teams])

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
