import { useRef, type CSSProperties, type PointerEvent } from 'react'
import { BONUS_BOTTLES, BOTTLE_ML, formatLiters } from '@/constants/water'
import { WaterBottle } from './WaterBottle'

type WaterBottleScaleProps = {
  goalMl: number
  valueMl: number
  onChange: (ml: number) => void
  disabled?: boolean
}

/** Mais de 6 garrafas: quebra em 2 fileiras. */
const SINGLE_ROW_MAX = 6

/** Índice da garrafa debaixo do dedo (funciona entre fileiras). */
function bottleIndexAt(x: number, y: number): number | null {
  const target = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-bottle]')
  return target ? Number(target.dataset.bottle) : null
}

/**
 * Escala de garrafinhas (500 ml cada): toque numa garrafa para encher até
 * ela, toque na última cheia para esvaziá-la, ou arraste o dedo pela fileira.
 * Depois da meta vêm 2 garrafas "bônus" para registrar o que passou.
 *
 * touch-action: none só aqui: o arraste não rola a página, mas o resto da
 * tela continua rolando normalmente.
 */
export function WaterBottleScale({ goalMl, valueMl, onChange, disabled }: WaterBottleScaleProps) {
  const goalBottles = Math.round(goalMl / BOTTLE_ML)
  const total = goalBottles + BONUS_BOTTLES
  const filledCount = Math.round(valueMl / BOTTLE_ML)
  const columns = total > SINGLE_ROW_MAX ? Math.ceil(total / 2) : total

  // Gesto atual: garrafa onde começou e se o dedo já passou para outra.
  const gesture = useRef<{ start: number; dragged: boolean } | null>(null)

  /** Toque simples: enche até a garrafa; se ela já é a última cheia, esvazia. */
  function tap(index: number) {
    onChange(index + 1 === filledCount ? index * BOTTLE_ML : (index + 1) * BOTTLE_ML)
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled || (event.pointerType === 'mouse' && event.button !== 0)) return
    const index = bottleIndexAt(event.clientX, event.clientY)
    if (index === null) return
    event.preventDefault()
    // Captura: o dedo pode sair da garrafa (ou da fileira) sem perder o gesto.
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = { start: index, dragged: false }
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = gesture.current
    if (!current) return
    const index = bottleIndexAt(event.clientX, event.clientY)
    if (index === null) return
    if (!current.dragged && index === current.start) return
    current.dragged = true
    if ((index + 1) * BOTTLE_ML !== valueMl) onChange((index + 1) * BOTTLE_ML)
  }

  function handlePointerUp() {
    const current = gesture.current
    gesture.current = null
    if (current && !current.dragged) tap(current.start)
  }

  return (
    <div
      role="group"
      aria-label={`Garrafinhas de 500 ml: ${formatLiters(valueMl)} de ${formatLiters(goalMl)}`}
      className="grid touch-none gap-x-1.5 gap-y-3 select-none [grid-template-columns:repeat(var(--cols),minmax(0,1fr))]"
      style={{ '--cols': columns } as CSSProperties}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => (gesture.current = null)}
    >
      {Array.from({ length: total }, (_, index) => {
        const bonus = index >= goalBottles
        const filled = index < filledCount
        return (
          <button
            key={index}
            type="button"
            data-bottle={index}
            disabled={disabled}
            aria-pressed={filled}
            aria-label={`${bonus ? 'Garrafa bônus' : 'Garrafa'} ${index + 1}: ${formatLiters((index + 1) * BOTTLE_ML)}`}
            // Mouse e toque já foram tratados no pointerup; aqui só o teclado (detail 0).
            onClick={(event) => event.detail === 0 && tap(index)}
            className="flex h-16 flex-col items-center justify-end rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-water disabled:opacity-50"
          >
            <span className="pointer-events-none h-14 w-full max-w-9">
              <WaterBottle filled={filled} bonus={bonus} />
            </span>
          </button>
        )
      })}
    </div>
  )
}
