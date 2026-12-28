import { lazy, Suspense, type ComponentProps } from 'react'

// O carrossel (com as imagens dele) e o aviso de novidade só baixam quando vão
// abrir: quem já viu não paga nada no carregamento do app.
const OnboardingCarousel = lazy(() =>
  import('./OnboardingCarousel').then((module) => ({ default: module.OnboardingCarousel })),
)
const DuelsNews = lazy(() => import('./DuelsNews').then((module) => ({ default: module.DuelsNews })))

export function LazyOnboarding(props: ComponentProps<typeof OnboardingCarousel>) {
  return (
    <Suspense fallback={null}>
      <OnboardingCarousel {...props} />
    </Suspense>
  )
}

export function LazyDuelsNews(props: ComponentProps<typeof DuelsNews>) {
  return (
    <Suspense fallback={null}>
      <DuelsNews {...props} />
    </Suspense>
  )
}
