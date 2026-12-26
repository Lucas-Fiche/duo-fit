import { CircleCheck, Heart, Repeat2, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

/**
 * Como o check-in conta:
 *   counted  → somou no placar;
 *   coopOnly → a categoria já tinha pontuado no dia: soma só para a Meta do Casal;
 *   repeated → o mesmo no Duelo entre Casais, onde não há meta: não soma pontos.
 */
export type CountedKind = 'counted' | 'coopOnly' | 'repeated'

type Look = { icon: LucideIcon; text: string; color: string }

const LOOKS: Record<CountedKind, Look> = {
  counted: {
    icon: CircleCheck,
    text: 'Contabilizado',
    color: 'text-success',
  },
  coopOnly: {
    icon: Heart,
    text: 'Só Meta do Casal',
    color: 'text-tertiary',
  },
  repeated: {
    icon: Repeat2,
    text: 'Categoria já pontuada',
    color: 'text-on-surface-variant',
  },
}

/** Selo do check-in, ao lado do horário. */
export function CountedBadge({ kind }: { kind: CountedKind }) {
  const { icon: Icon, text, color } = LOOKS[kind]
  return (
    <span className={cn('inline-flex items-center gap-1 font-medium', color)}>
      <Icon className="size-3.5" aria-hidden />
      {text}
    </span>
  )
}
