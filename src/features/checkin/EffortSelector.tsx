import { useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { PageSection } from '@/components/layout/PageSection'
import { Card } from '@/components/ui'
import { cn } from '@/lib/cn'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { PartnerColor } from '@/types/domain'
import { barBounds, barPath, EFFORT_LEVELS, levelFromRatio, RAMP } from './effortRamp'

type Props = {
  value: number
  onChange: (value: number) => void
  /** Cor de quem está registrando (as barras acendem nela). */
  color: PartnerColor
}

const FILL: Record<PartnerColor, string> = {
  coral: 'fill-coral-accent',
  teal: 'fill-teal-accent',
  blue: 'fill-blue-accent',
}
/** A cor fica mais forte a cada nível: a rampa também "mostra" a intensidade. */
const LEVEL_OPACITY = [0.35, 0.5, 0.65, 0.82, 1]

/**
 * "Nível de esforço" de 1 a 5 em forma de rampa. Marca tocando numa barra
 * ou arrastando o dedo na horizontal (na vertical a tela continua rolando,
 * graças ao touch-action: pan-y). Para leitores de tela é um slider.
 */
export function EffortSelector({ value, onChange, color }: Props) {
  const trackRef = useRef<HTMLDivElement>(null)
  const max = EFFORT_LEVELS.length
  const current = EFFORT_LEVELS[value - 1]

  function select(level: number) {
    if (level === value) return
    navigator.vibrate?.(8) // Android; o Safari do iPhone ignora
    onChange(level)
  }

  function selectFromPointer(event: PointerEvent<HTMLDivElement>) {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect) return
    select(levelFromRatio((event.clientX - rect.left) / rect.width))
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    // Captura o dedo: o arraste continua valendo mesmo saindo da rampa.
    event.currentTarget.setPointerCapture(event.pointerId)
    selectFromPointer(event)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) selectFromPointer(event)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const next: Record<string, number> = {
      ArrowRight: value + 1,
      ArrowUp: value + 1,
      ArrowLeft: value - 1,
      ArrowDown: value - 1,
      Home: 1,
      End: max,
    }
    if (!(event.key in next)) return
    event.preventDefault()
    select(Math.min(max, Math.max(1, next[event.key])))
  }

  const knobLeft = (barBounds(value - 1).center / RAMP.width) * 100

  return (
    <PageSection title="Nível de esforço" titleId="effort-title">
      <Card className="flex flex-col gap-3">
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-labelledby="effort-title"
          aria-valuemin={1}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={`${value} de ${max}, ${current.label}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onKeyDown={handleKeyDown}
          className="relative cursor-pointer touch-pan-y pb-3 outline-none select-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-primary"
        >
          <svg viewBox={`0 0 ${RAMP.width} ${RAMP.height}`} className="block h-auto w-full" aria-hidden>
            {EFFORT_LEVELS.map((_, index) => {
              const lit = index < value
              return (
                <path
                  key={index}
                  d={barPath(index)}
                  className={cn(
                    'transition-[fill,fill-opacity] duration-[160ms]',
                    lit ? FILL[color] : 'fill-surface-container-high',
                  )}
                  style={{ fillOpacity: lit ? LEVEL_OPACITY[index] : 1 }}
                />
              )
            })}
          </svg>

          {/* Bolinha na base da barra escolhida; desliza quando o nível muda. */}
          <span
            aria-hidden
            className={cn(
              'pointer-events-none absolute bottom-0 size-7 -translate-x-1/2 rounded-full bg-white shadow-[0_2px_0_0_var(--color-stroke)] ring-[3px]',
              'transition-[left] duration-[160ms] ease-enter motion-reduce:transition-none',
              PARTNER_STYLES[color].ring,
            )}
            style={{ left: `${knobLeft}%` }}
          />
        </div>

        <div className="flex items-center gap-3 rounded-md border-2 border-stroke px-3 py-2.5" aria-hidden>
          <span
            className={cn(
              'tabular inline-flex size-9 shrink-0 items-center justify-center rounded-full font-display text-title-md font-extrabold',
              PARTNER_STYLES[color].softBg,
              PARTNER_STYLES[color].text,
            )}
          >
            {value}
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="font-display text-title-md text-on-surface">{current.label}</span>
            <span className="text-body-sm text-on-surface-variant">{current.description}</span>
          </div>
        </div>
      </Card>
    </PageSection>
  )
}
