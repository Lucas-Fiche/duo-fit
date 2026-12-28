import { CircleCheck } from 'lucide-react'
import { useRef, type ReactNode } from 'react'
import { Mascot } from '@/components/brand/Mascot'
import { TeamFields } from '@/components/duel/TeamFields'
import { TugOfWarTeams } from '@/components/duel/TugOfWarTeams'
import { cardClasses } from '@/components/ui'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { cn } from '@/lib/cn'
import type { ChallengeMode } from '@/types/domain'
import { SetupSection } from './SetupSection'
import { fieldError, type DraftError } from './draftValidation'
import type { ChallengeDraft } from './useChallengeDraft'

type Props = {
  draft: ChallengeDraft
  onChange: (patch: Partial<ChallengeDraft>) => void
  /** Aparecem depois do 1º toque em "Continuar". */
  errors: DraftError[]
  /** Modalidades livres: a do desafio em andamento aparece, mas não pode ser escolhida. */
  available: ChallengeMode[]
}

/** Etapa 1 de "Criar Novo Desafio": a modalidade e, entre casais, a identidade do meu casal. */
export function ModeStep({ draft, onChange, errors, available }: Props) {
  const isTeams = draft.mode === 'teams'
  const teamSection = useRef<HTMLDivElement>(null)

  function selectMode(mode: ChallengeMode) {
    onChange({ mode })
    if (mode !== 'teams') return
    // "Seu casal" só existe depois desta renderização: espera o próximo quadro para rolar até lá.
    requestAnimationFrame(() => teamSection.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  return (
    <>
      <div role="radiogroup" aria-label="Modalidade do desafio" className="flex flex-col gap-3">
        <ModeCard
          mode="couple"
          taken={!available.includes('couple')}
          selected={!isTeams}
          onSelect={selectMode}
          people="2 pessoas"
          description="Você contra seu par no placar, e os dois juntos na Meta Cooperativa."
          art={<Mascot pose="training" className="w-28" />}
        />
        <ModeCard
          mode="teams"
          taken={!available.includes('teams')}
          selected={isTeams}
          onSelect={selectMode}
          people="4 pessoas"
          description="Seu casal contra outro casal. A maior soma de pontos vence."
          art={
            // Largura com folga: o selo de escolhido, no canto, não toca nas orelhas do lobo.
            <span className="flex w-5/6 max-w-64">
              <TugOfWarTeams left="capivara" right="lobo-guara" longRope />
            </span>
          }
        />
      </div>

      {isTeams && (
        // scroll-mt: a seção para logo abaixo do cabeçalho fixo.
        <div ref={teamSection} className="scroll-mt-28">
          <SetupSection title="Seu casal">
            <TeamFields
              value={draft.team}
              onChange={(patch) => onChange({ team: { ...draft.team, ...patch } })}
              nameError={fieldError(errors, 'teamName')}
            />
            <p className="text-body-sm text-on-surface-variant">
              O casal adversário escolhe o nome, a cor e os mascotes dele ao aceitar o convite.
            </p>
          </SetupSection>
        </div>
      )}
    </>
  )
}

type ModeCardProps = {
  mode: ChallengeMode
  /** Já tem um deste tipo em andamento. */
  taken: boolean
  selected: boolean
  onSelect: (mode: ChallengeMode) => void
  people: string
  description: string
  art: ReactNode
}

/** Card tátil de uma modalidade: ilustração em cima, nome e explicação embaixo. */
function ModeCard({ mode, taken, selected, onSelect, people, description, art }: ModeCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={taken}
      onClick={() => onSelect(mode)}
      className={cn(
        cardClasses({ tone: selected ? 'coral' : 'default' }),
        'relative flex flex-col gap-3 p-4 text-left transition-transform duration-[120ms] active:scale-[0.99] disabled:opacity-60',
      )}
    >
      {selected && <CircleCheck className="absolute top-3 right-3 size-6 text-primary" aria-hidden />}
      <span className="flex h-24 items-end justify-center">{art}</span>
      <span className="flex flex-col gap-0.5">
        <span className="flex flex-wrap items-baseline justify-between gap-x-2">
          <span className="font-display text-headline-md tracking-tight text-on-surface">
            {CHALLENGE_MODES[mode].label}
          </span>
          <span className="font-display text-label-lg font-extrabold text-primary">{people}</span>
        </span>
        <span className="text-body-md text-on-surface-variant">
          {taken ? 'Você já tem um deste em andamento.' : description}
        </span>
      </span>
    </button>
  )
}
