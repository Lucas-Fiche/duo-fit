import { cn } from '@/lib/cn'

type Props = {
  /** Começo e fim do trecho preenchido, em % da trilha. */
  from?: number
  to: number
  /** Folga em px antes e depois do brilho (ex.: maior perto do nó do cabo de guerra). */
  insetStart?: number
  insetEnd?: number
  className?: string
}

/**
 * Brilho do Duolingo: um fio claro na parte de cima do trecho preenchido, que
 * dá volume sem poluir. Vai dentro da trilha (PROGRESS_TRACK), que é relative
 * e recorta os cantos. Em trechos curtos demais a largura chega a 0 e ele some.
 */
export function ProgressGloss({ from = 0, to, insetStart = 8, insetEnd = 8, className }: Props) {
  return (
    <span
      aria-hidden
      className={cn('pointer-events-none absolute top-[3px] h-1 rounded-full bg-white/35', className)}
      style={{
        left: `calc(${from}% + ${insetStart}px)`,
        width: `max(0px, calc(${to - from}% - ${insetStart + insetEnd}px))`,
      }}
    />
  )
}
