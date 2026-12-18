import { lazy, Suspense, type ComponentProps } from 'react'

// O carrossel (e as imagens dele) só baixa quando vai abrir: quem já viu o
// tutorial não paga nada no carregamento do app.
const OnboardingCarousel = lazy(() =>
  import('./OnboardingCarousel').then((module) => ({ default: module.OnboardingCarousel })),
)

export function LazyOnboarding(props: ComponentProps<typeof OnboardingCarousel>) {
  return (
    <Suspense fallback={null}>
      <OnboardingCarousel {...props} />
    </Suspense>
  )
}
