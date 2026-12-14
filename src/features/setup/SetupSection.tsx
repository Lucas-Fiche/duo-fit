import type { ReactNode } from 'react'
import { PageSection } from '@/components/layout/PageSection'
import { Card } from '@/components/ui'

type Props = {
  title: string
  /** Número da etapa (1, 2, 3…). Sem número = bloco final (Resumo). */
  step?: number
  children: ReactNode
}

/**
 * Etapa do Setup: título direto no fundo (com o número num círculo coral)
 * e o conteúdo num card, como nas outras telas.
 */
export function SetupSection({ title, step, children }: Props) {
  return (
    <PageSection
      title={title}
      label={step ? `${step}. ${title}` : title}
      icon={
        step ? (
          <span
            aria-hidden
            className="tabular inline-flex size-7 items-center justify-center rounded-full bg-coral font-display text-label-lg font-extrabold text-white"
          >
            {step}
          </span>
        ) : undefined
      }
    >
      <Card className="flex flex-col gap-4">{children}</Card>
    </PageSection>
  )
}
