import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { TextField } from '@/components/ui'
import { TEAM_COLORS, TEAM_MASCOT_KEYS, TEAM_MASCOTS, TEAM_NAME_MAX } from '@/constants/teams'
import { cn } from '@/lib/cn'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { TeamInput } from '@/types/domain'
import { TeamArt } from './TeamArt'

type Props = {
  value: TeamInput
  onChange: (patch: Partial<TeamInput>) => void
  nameError?: string
  /** Casal que já está no desafio: a cor e o mascote dele aparecem como "em uso". */
  taken?: Pick<TeamInput, 'color' | 'mascot'>
}

/** Nome, cor e mascote do casal. Usado ao criar um Duelo entre Casais e ao aceitar um. */
export function TeamFields({ value, onChange, nameError, taken }: Props) {
  return (
    <>
      <TextField
        id="team-name"
        label="Nome do casal"
        placeholder="Ex.: Dupla Imbatível"
        maxLength={TEAM_NAME_MAX}
        value={value.name}
        onChange={(event) => onChange({ name: event.target.value })}
        error={nameError}
      />

      <Choice label="Cor do casal" className="flex">
        {TEAM_COLORS.map((color) => {
          const inUse = taken?.color === color.value
          const selected = value.color === color.value
          return (
            <button
              key={color.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={inUse}
              onClick={() => onChange({ color: color.value })}
              className="flex flex-1 flex-col items-center gap-1.5 rounded-md py-1 disabled:opacity-45"
            >
              <span
                className={cn(
                  'inline-flex size-11 items-center justify-center rounded-full ring-offset-2 ring-offset-surface-container-lowest transition-shadow duration-[120ms]',
                  PARTNER_STYLES[color.value].solid,
                  selected && cn('ring-[3px]', PARTNER_STYLES[color.value].ring),
                )}
              >
                {selected && <Check className="size-5" strokeWidth={3} aria-hidden />}
              </span>
              <span className="font-display text-label-sm font-extrabold text-on-surface">
                {inUse ? 'Em uso' : color.label}
              </span>
            </button>
          )
        })}
      </Choice>

      <Choice label="Mascotes" className="grid grid-cols-2">
        {TEAM_MASCOT_KEYS.map((mascot) => {
          const inUse = taken?.mascot === mascot
          const selected = value.mascot === mascot
          return (
            <button
              key={mascot}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={inUse}
              onClick={() => onChange({ mascot })}
              className={cn(
                'flex min-w-0 flex-col items-center gap-1 rounded-2xl border-2 border-b-4 px-2 pt-3 pb-2',
                'transition-[background-color,border-color,transform] duration-[120ms] active:scale-[0.98] disabled:opacity-45',
                selected
                  ? cn(PARTNER_STYLES[value.color].softBg, PARTNER_STYLES[value.color].border)
                  : 'border-stroke bg-surface-container-lowest',
              )}
            >
              <TeamArt mascot={mascot} side="left" />
              <span className="inline-flex items-center gap-1 font-display text-label-lg font-extrabold text-on-surface">
                {selected && (
                  <Check className={cn('size-4', PARTNER_STYLES[value.color].text)} strokeWidth={3} aria-hidden />
                )}
                {TEAM_MASCOTS[mascot].label}
              </span>
              {inUse && <span className="text-body-sm text-on-surface-variant">Em uso</span>}
            </button>
          )
        })}
      </Choice>
    </>
  )
}

/** Rótulo + opções das quais se escolhe uma. `className` define a disposição (linha ou grade). */
function Choice({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-display text-label-lg font-extrabold text-on-surface">{label}</span>
      <div role="radiogroup" aria-label={label} className={cn('gap-2.5', className)}>
        {children}
      </div>
    </div>
  )
}
