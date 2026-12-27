import { ArrowLeft, Copy, Download } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'
import { Button } from '@/components/ui'
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock'
import { cn } from '@/lib/cn'
import { isStandalone } from '@/lib/device'
import { preloadImages } from '@/lib/preloadImages'
import { InstallSlideBody } from './InstallSlideBody'
import { installCopy } from './installScenario'
import { OnboardingDots } from './OnboardingDots'
import { SlideIllustration, SlideRows } from './SlideParts'
import { ACCENT_STYLES } from './accentStyles'
import { INFO_SLIDES, INSTALL_ART } from './slides'
import type { SlideAccent, SlideArt, SlideRow } from './slideTypes'
import { useInstallSlide } from './useInstallSlide'

type Props = {
  /** first-run: primeiro acesso (concluir/pular grava "visto"). review: aberto pelo Perfil. */
  mode: 'first-run' | 'review'
  /** Concluiu, pulou ou fechou. */
  onClose: () => void
}

// Distância mínima (px) para um arraste horizontal virar troca de slide.
const SWIPE_PX = 50

const BACK_BUTTON =
  'inline-flex h-12 shrink-0 items-center gap-1.5 rounded-2xl px-3 font-display font-extrabold text-on-surface-variant hover:bg-surface-container-low'

const CONTINUE_BUTTON =
  'press-3d min-h-12 w-full rounded-2xl border-2 border-stroke bg-surface-container-lowest px-4 py-2 font-display text-[15px] leading-tight font-extrabold text-on-surface [--press-depth:2px] hover:bg-surface-container-low'

type Slide = {
  key: string
  accent: SlideAccent
  art: SlideArt
  compactArt?: boolean
  title: string
  rows?: SlideRow[]
  text?: string
  body?: ReactNode
}

/**
 * Tutorial em carrossel (tela cheia, por cima do app). Os slides de
 * apresentação + o de instalação, que some quando o app já está instalado
 * (aberto pelo ícone). Troca de slide por botões, pontos, arraste ou setas
 * do teclado, sempre com transform/opacity (e sem animação com "reduzir
 * movimento"). Nada aqui prende a pessoa: "Pular" e "Continuar no navegador"
 * sempre fecham.
 */
export function OnboardingCarousel({ mode, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingRefs = useRef<(HTMLHeadingElement | null)[]>([])
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const [index, setIndex] = useState(0)
  // Decidido uma vez ao abrir: instalar no meio do tutorial não tira o slide da tela.
  const [withInstall] = useState(() => !isStandalone())
  const install = useInstallSlide()
  useBodyScrollLock()

  const installInfo = installCopy(install.scenario)
  const slides: Slide[] = [
    ...INFO_SLIDES,
    ...(withInstall
      ? [
          {
            key: 'instalar',
            accent: 'coral' as const,
            art: INSTALL_ART,
            // Com passos ou aviso abaixo, a arte encolhe para tudo caber sem rolar.
            compactArt: install.scenario !== 'prompt' && install.scenario !== 'installed',
            ...installInfo,
            body: <InstallSlideBody scenario={install.scenario} showLinkField={install.showLinkField} />,
          },
        ]
      : []),
  ]
  const lastIndex = slides.length - 1
  const isLast = index === lastIndex
  const onInstallSlide = withInstall && isLast
  const primaryVariant = ACCENT_STYLES[slides[index].accent].button

  useEffect(() => {
    dialogRef.current?.showModal()
    // A arte do 1º slide carrega já; as próximas baixam em silêncio para a troca não piscar.
    preloadImages([...INFO_SLIDES.flatMap(({ art }) => ('src' in art ? art.src : [])), INSTALL_ART.src])
  }, [])

  // A cada troca, o foco vai para o título do slide (o leitor de tela anuncia).
  // preventScroll: focar não pode rolar a faixa dos slides.
  useEffect(() => {
    headingRefs.current[index]?.focus({ preventScroll: true })
  }, [index])

  const goTo = (next: number) => setIndex(Math.max(0, Math.min(lastIndex, next)))

  function handleTouchStart(event: TouchEvent) {
    if (event.touches.length !== 1) return
    touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY }
  }

  function handleTouchEnd(event: TouchEvent) {
    const start = touchStart.current
    touchStart.current = null
    if (!start) return
    const dx = event.changedTouches[0].clientX - start.x
    const dy = event.changedTouches[0].clientY - start.y
    // Só arraste claramente horizontal: rolar o texto na vertical não troca de slide.
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return
    goTo(index + (dx < 0 ? 1 : -1))
  }

  const finishLabel = mode === 'review' ? 'Fechar' : 'Começar'
  const continueLabel = install.scenario === 'ios' ? 'Já adicionei, continuar' : 'Continuar no navegador por enquanto'

  /** Botão principal da base: Próximo, a ação de instalar ou o de concluir. */
  function renderPrimary() {
    if (!isLast) {
      return (
        <Button fullWidth variant={primaryVariant} onClick={() => goTo(index + 1)}>
          Próximo
        </Button>
      )
    }
    if (!onInstallSlide || install.scenario === 'installed') {
      return (
        <Button fullWidth variant={primaryVariant} onClick={onClose}>
          {finishLabel}
        </Button>
      )
    }
    if (install.scenario === 'prompt') {
      return (
        <Button
          fullWidth
          variant={primaryVariant}
          isLoading={install.isPrompting}
          leftIcon={<Download className="size-5" />}
          onClick={() => void install.install()}
        >
          Instalar DuoFit
        </Button>
      )
    }
    if (install.scenario === 'in-app') {
      return (
        <Button
          fullWidth
          variant={primaryVariant}
          leftIcon={<Copy className="size-5" />}
          onClick={() => void install.copyLink()}
        >
          {install.copied ? 'Link copiado!' : 'Copiar link'}
        </Button>
      )
    }
    // iOS e outros navegadores: não há botão de instalar; o "continuar" ocupa o lugar,
    // em branco (secundário) e podendo quebrar em 2 linhas.
    return (
      <button type="button" onClick={onClose} className={CONTINUE_BUTTON}>
        {continueLabel}
      </button>
    )
  }

  const showContinueLink = onInstallSlide && (install.scenario === 'prompt' || install.scenario === 'in-app')

  return (
    <dialog
      ref={dialogRef}
      aria-label="Tutorial do DuoFit"
      // Esc fecha como o "Pular" (o <dialog> fecharia sozinho sem avisar o app).
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') goTo(index + 1)
        if (event.key === 'ArrowLeft') goTo(index - 1)
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-surface p-0 open:flex backdrop:bg-surface"
    >
      <div className="mx-auto flex h-full w-full max-w-md flex-col pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
        {/* Topo: pontos no centro e "Pular" discreto (some no último slide, onde o botão principal conclui). */}
        <div className="grid h-10 shrink-0 grid-cols-[1fr_auto_1fr] items-center px-4">
          <span aria-hidden />
          <OnboardingDots accents={slides.map((slide) => slide.accent)} index={index} onSelect={goTo} />
          <div className="flex justify-end">
            {!isLast && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-md px-3 py-2 font-display text-label-lg font-extrabold text-on-surface-variant hover:bg-surface-container-low"
              >
                Pular
              </button>
            )}
          </div>
        </div>

        {/* Faixa dos slides: anda com transform; os de fora ficam inertes (sem foco nem leitor de tela). */}
        <div
          className="min-h-0 flex-1 touch-pan-y overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex h-full transition-transform duration-300 ease-out motion-reduce:transition-none"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {slides.map((slide, i) => (
              <section
                key={slide.key}
                aria-roledescription="slide"
                aria-label={`${i + 1} de ${slides.length}`}
                inert={i !== index}
                className={cn(
                  'flex h-full w-full shrink-0 flex-col overflow-y-auto overscroll-contain px-6 pt-2 pb-4 text-center',
                  'transition-opacity duration-300 motion-reduce:transition-none',
                  i === index ? 'opacity-100' : 'opacity-0',
                )}
              >
                {/* my-auto: centraliza na altura sem cortar o topo quando o conteúdo precisa rolar. */}
                <div className="my-auto flex flex-col gap-4">
                  <SlideIllustration art={slide.art} accent={slide.accent} compact={slide.compactArt} eager={i === 0} />
                  <div className="flex flex-col gap-2">
                    <h2
                      ref={(element) => {
                        headingRefs.current[i] = element
                      }}
                      tabIndex={-1}
                      className="font-display text-2xl leading-tight font-black tracking-tight text-balance text-slate-900 outline-none sm:text-[26px]"
                    >
                      {slide.title}
                    </h2>
                    {slide.text && <p className="text-body-md text-pretty text-on-surface-variant">{slide.text}</p>}
                  </div>
                  {slide.rows && <SlideRows rows={slide.rows} accent={slide.accent} />}
                  {slide.body}
                </div>
              </section>
            ))}
          </div>
        </div>

        {/* Base: Voltar e o botão principal (na cor do slide). */}
        <div className="flex shrink-0 flex-col gap-2 px-6 pt-2">
          <div className="flex items-center gap-2">
            {index > 0 && (
              <button type="button" onClick={() => goTo(index - 1)} className={BACK_BUTTON}>
                <ArrowLeft className="size-5" aria-hidden /> Voltar
              </button>
            )}
            <div className="flex min-w-0 flex-1">{renderPrimary()}</div>
          </div>
          {/* Linha do "continuar" reservada desde o 1º slide: os pontos não pulam no último. */}
          {withInstall && (
            <div className="flex h-8 justify-center">
              {showContinueLink && (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md px-3 text-label-lg font-bold text-on-surface-variant underline underline-offset-4"
                >
                  {continueLabel}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </dialog>
  )
}
