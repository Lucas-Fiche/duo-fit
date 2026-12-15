import { Droplet, Settings2 } from 'lucide-react'
import { Link } from 'react-router'
import { PageSection } from '@/components/layout/PageSection'
import { Card, ProgressBar } from '@/components/ui'
import { formatLiters } from '@/constants/water'
import { WaterBottleScale } from './WaterBottleScale'

type WaterCheckInSectionProps = {
  goalMl: number
  valueMl: number
  onChange: (ml: number) => void
  /** Desafio com pesagem e nenhum peso registrado: meta padrão, convida a pesar. */
  showCustomizeHint: boolean
  disabled?: boolean
}

/** "Hidratação de hoje": resumo em litros + escala de garrafinhas. */
export function WaterCheckInSection({
  goalMl,
  valueMl,
  onChange,
  showCustomizeHint,
  disabled,
}: WaterCheckInSectionProps) {
  const percent = Math.round((valueMl / goalMl) * 100)
  const reached = valueMl >= goalMl

  return (
    <PageSection
      title="Hidratação de hoje"
      icon={<Droplet className="size-5 text-water" aria-hidden />}
      aside="Toque ou arraste"
    >
      <Card className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <p
            className="tabular flex items-baseline justify-between gap-2 font-display font-extrabold"
            aria-live="polite"
          >
            <span className="text-headline-md text-on-surface">
              {formatLiters(valueMl)}{' '}
              <span className="text-title-md text-on-surface-variant">/ {formatLiters(goalMl)}</span>
            </span>
            <span className={reached ? 'text-title-md text-water' : 'text-title-md text-on-surface-variant'}>
              {percent}%
            </span>
          </p>
          <ProgressBar value={valueMl} max={goalMl} tone="water" label="Progresso da meta de água" />
        </div>

        <WaterBottleScale goalMl={goalMl} valueMl={valueMl} onChange={onChange} disabled={disabled} />

        <p className="text-body-sm text-on-surface-variant">
          Cada garrafinha = 500 ml. As tracejadas são bônus, para registrar o que passar da meta.
        </p>

        {showCustomizeHint && (
          <Link
            to="/diario?aba=evolucao&peso=1"
            className="flex items-center gap-2 rounded-md border-2 border-water-line bg-water-container px-3 py-2.5 font-display text-label-lg font-extrabold text-on-water-container"
          >
            <Settings2 className="size-4 shrink-0" aria-hidden />
            <span>
              Meta padrão de {formatLiters(goalMl)} •{' '}
              <span className="underline">Registre seu peso para personalizar</span>
            </span>
          </Link>
        )}
      </Card>
    </PageSection>
  )
}
