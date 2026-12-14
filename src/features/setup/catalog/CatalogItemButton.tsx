import { Check } from 'lucide-react'
import { ActivityIcon } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { CATALOG_KIND_DEFAULTS, type CatalogItem, type CatalogKind } from '@/constants/activityCatalog'
import { cn } from '@/lib/cn'

type Props = {
  item: CatalogItem
  kind: CatalogKind
  selected: boolean
  /** Já estava no desafio quando o catálogo abriu. */
  inChallenge: boolean
  /** Limite de atividades atingido: só dá para marcar depois de desmarcar outra (o rodapé explica). */
  locked: boolean
  onToggle: () => void
}

/** Uma modalidade do catálogo: um toque marca ou desmarca. */
export function CatalogItemButton({ item, kind, selected, inChallenge, locked, onToggle }: Props) {
  const { points } = CATALOG_KIND_DEFAULTS[kind]
  const pointsLabel = `${formatNumber(points)} ${points >= 2 ? 'pts' : 'pt'}`
  const ruleLabel = kind === 'workout' ? 'esforço 1–5' : 'sem esforço'

  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={locked}
      onClick={onToggle}
      className={cn(
        'press-3d flex w-full items-center gap-3 rounded-md border-2 px-3 py-2.5 text-left [--press-depth:2px]',
        selected
          ? 'border-coral bg-primary-soft [--press-shade:var(--color-coral)]'
          : 'border-stroke bg-surface-container-lowest',
        'disabled:cursor-not-allowed disabled:opacity-50',
      )}
    >
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-full transition-colors duration-[120ms]',
          selected ? 'bg-coral text-white' : 'bg-primary-soft text-primary',
        )}
      >
        <ActivityIcon icon={item.icon} className="size-[18px]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-title-md tracking-tight text-on-surface">{item.name}</span>
        <span className="text-body-sm text-on-surface-variant">
          <strong className="tabular font-display font-extrabold text-primary">{pointsLabel}</strong>
          {` • ${ruleLabel}`}
          {inChallenge && ' • no desafio'}
        </span>
      </span>
      {/* Marcador redondo: cheio com ✓ quando a modalidade está selecionada. */}
      <span
        aria-hidden
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-[120ms]',
          selected ? 'border-coral bg-coral text-white' : 'border-stroke bg-surface-container-lowest',
        )}
      >
        {selected && <Check className="size-3.5" />}
      </span>
    </button>
  )
}
