import { CircleCheck, Heart, Repeat2, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * Como o check-in conta:
 *   counted  → somou no placar;
 *   coopOnly → a categoria já tinha pontuado no dia: soma só para a Meta do Casal;
 *   repeated → o mesmo no Duelo entre Casais, onde não há meta: não soma pontos.
 */
export type CountedKind = 'counted' | 'coopOnly' | 'repeated'

type Look = { icon: LucideIcon; text: string; color: string; onColor: string; onColorIcon: string }

const LOOKS: Record<CountedKind, Look> = {
  counted: {
    icon: CircleCheck,
    text: 'Contabilizado',
    color: 'text-success',
    onColor: 'text-emerald-100',
    onColorIcon: 'text-emerald-200',
  },
  coopOnly: {
    icon: Heart,
    text: 'Só Meta do Casal',
    color: 'text-tertiary',
    onColor: 'text-pink-100',
    onColorIcon: 'text-pink-200',
  },
  repeated: {
    icon: Repeat2,
    text: 'Categoria já pontuada',
    color: 'text-on-surface-variant',
    onColor: 'text-white',
    onColorIcon: 'text-white',
  },
}

/** Selo do check-in. No card colorido vira pílula escura translúcida (contraste > 5:1). */
export function CountedBadge({ kind, onColor }: { kind: CountedKind; onColor: boolean }) {
  const look = LOOKS[kind]
  const Icon = look.icon
  if (onColor) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/20 px-2 py-0.5 text-[11px] font-bold',
          look.onColor,
        )}
      >
        <Icon className={cn('size-3', look.onColorIcon)} aria-hidden />
        {look.text}
      </span>
    )
  }
  return (
    <span className={cn('inline-flex items-center gap-1 font-medium', look.color)}>
      <Icon className="size-3.5" aria-hidden />
      {look.text}
    </span>
  )
}
