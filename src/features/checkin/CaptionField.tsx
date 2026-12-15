import { PageSection } from '@/components/layout/PageSection'
import { Card, TextArea } from '@/components/ui'

/** Mesmo limite do banco (check_ins.caption). */
const CAPTION_MAX = 280

type CaptionFieldProps = {
  value: string
  onChange: (value: string) => void
  /** Treino ou hábito: muda só a sugestão do campo. */
  isWorkout: boolean
}

/** Legenda opcional do check-in, com contador de caracteres. */
export function CaptionField({ value, onChange, isWorkout }: CaptionFieldProps) {
  return (
    <PageSection title="Legenda" aside="Opcional">
      <Card>
        <TextArea
          aria-label="Legenda para o diário"
          placeholder={
            isWorkout
              ? 'Como foi o treino de hoje? Conta para o seu parceiro…'
              : 'Quer contar algo para o seu parceiro?'
          }
          maxLength={CAPTION_MAX}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          hint={
            value.length >= CAPTION_MAX
              ? `${value.length}/${CAPTION_MAX} · Limite de caracteres atingido`
              : `${value.length}/${CAPTION_MAX}`
          }
        />
      </Card>
    </PageSection>
  )
}
