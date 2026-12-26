import { useState } from 'react'
import { Chip, TextField } from '@/components/ui'
import { todayIn } from '@/lib/dates'
import { SetupSection } from './SetupSection'
import { fieldError, type DraftError } from './draftValidation'
import type { ChallengeDraft } from './useChallengeDraft'

const DURATIONS = [30, 60, 90]

type Props = {
  draft: ChallengeDraft
  onChange: (patch: Partial<ChallengeDraft>) => void
  /** Erros da validação (aparecem depois da 1ª tentativa de criar). */
  errors: DraftError[]
}

export function BasicsSection({ draft, onChange, errors }: Props) {
  // Aviso quando uma data passada é trocada por hoje (issue #5).
  const [dateAdjusted, setDateAdjusted] = useState(false)

  /**
   * O "min" bloqueia datas passadas no Chrome, mas o seletor do iPhone
   * ignora o min e no computador dá para digitar. Então conferimos aqui:
   * data vazia ou anterior a hoje vira hoje, com um aviso embaixo.
   */
  function changeStartDate(value: string) {
    const today = todayIn()
    const isPast = !value || value < today
    setDateAdjusted(isPast)
    onChange({ startDate: isPast ? today : value })
  }

  return (
    <SetupSection step={1} title="Detalhes">
      <TextField
        id="challenge-name"
        label="Nome do Desafio"
        placeholder="Ex.: Projeto 60 Dias"
        maxLength={60}
        value={draft.name}
        onChange={(e) => onChange({ name: e.target.value })}
        error={fieldError(errors, 'name')}
      />
      <TextField
        id="challenge-start-date"
        label="Data de Início"
        type="date"
        min={todayIn()}
        value={draft.startDate}
        onChange={(e) => changeStartDate(e.target.value)}
        hint={
          dateAdjusted ? 'O desafio só pode começar a partir de hoje: ajustamos a data para hoje.' : 'A partir de hoje.'
        }
        error={fieldError(errors, 'startDate')}
      />
      <div className="flex flex-col gap-1.5">
        <span className="font-display text-label-lg font-extrabold text-on-surface">Duração</span>
        <div className="grid grid-cols-3 gap-2">
          {DURATIONS.map((days) => (
            <Chip key={days} selected={draft.durationDays === days} onClick={() => onChange({ durationDays: days })}>
              {days} dias
            </Chip>
          ))}
        </div>
      </div>
    </SetupSection>
  )
}
