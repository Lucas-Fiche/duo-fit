import { Chip, TextField } from '@/components/ui'
import { todayIn } from '@/lib/dates'
import { SetupSection } from './SetupSection'
import type { ChallengeDraft } from './useChallengeDraft'

const DURATIONS = [30, 60, 90]

type Props = {
  draft: ChallengeDraft
  onChange: (patch: Partial<ChallengeDraft>) => void
}

export function BasicsSection({ draft, onChange }: Props) {
  return (
    <SetupSection title="1. Básico">
      <TextField
        label="Nome do Desafio"
        placeholder="Ex.: Projeto 60 Dias"
        maxLength={60}
        value={draft.name}
        onChange={(e) => onChange({ name: e.target.value })}
      />
      <TextField
        label="Data de Início"
        type="date"
        min={todayIn()}
        value={draft.startDate}
        onChange={(e) => onChange({ startDate: e.target.value })}
      />
      <div className="flex flex-col gap-1.5">
        <span className="text-label-lg">Duração</span>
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
