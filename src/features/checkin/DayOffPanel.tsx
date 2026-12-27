import { ChevronDown, CircleCheck, Dumbbell, Flame, RefreshCw, Shield, ShieldCheck, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { Mascot } from '@/components/brand/Mascot'
import { PageSection } from '@/components/layout/PageSection'
import { Card, cardClasses, TextArea } from '@/components/ui'
import { cn } from '@/lib/cn'
import { plural } from '@/lib/format'

type Props = {
  cardsLeft: number
  reason: string
  onReasonChange: (reason: string) => void
  /** Volta para o catálogo de atividades. */
  onCancel: () => void
  /** "Usar também em…", para quem está em dois desafios. */
  shareToggle?: ReactNode
}

/** Item da lista "Como funciona": ícone num círculo colorido + texto. */
function HowItem({ icon, iconClass, children }: { icon: ReactNode; iconClass: string; children: string }) {
  return (
    <li className="flex items-center gap-3">
      <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-full', iconClass)}>{icon}</span>
      <span className="text-body-md text-on-surface">{children}</span>
    </li>
  )
}

/** Modo Day Off (print 3b). */
export function DayOffPanel({ cardsLeft, reason, onReasonChange, onCancel, shareToggle }: Props) {
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-2.5">
        {/* Catálogo recolhido: toque para voltar */}
        <button
          type="button"
          onClick={onCancel}
          className={cardClasses({
            className: 'flex items-center gap-2 px-3.5 py-3 text-left text-body-md text-on-surface-variant',
          })}
        >
          <Dumbbell className="size-5" aria-hidden />
          <span className="flex-1">Catálogo de atividades (desabilitado)</span>
          <ChevronDown className="size-5" aria-hidden />
        </button>

        {/* Day Off selecionado (toque para desmarcar) */}
        <button
          type="button"
          aria-pressed="true"
          onClick={onCancel}
          className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-tertiary bg-tertiary-soft p-4 text-left"
        >
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-tertiary text-on-tertiary">
            <Shield className="size-5" aria-hidden />
          </span>
          <span className="flex flex-1 flex-col">
            <span className="font-display text-title-md tracking-tight text-on-tertiary-container">Usar Day Off</span>
            <span className="font-display text-label-lg font-extrabold text-tertiary">
              {cardsLeft === 1 ? 'Resta' : 'Restam'} {plural(cardsLeft, 'Day Off disponível', 'Days Off disponíveis')}
            </span>
          </span>
          <CircleCheck className="size-6 shrink-0 text-tertiary" aria-hidden />
        </button>
        {shareToggle}
      </div>

      {/* A capivara de folga: deixa claro, de cara, que descansar faz parte. */}
      <div className="flex flex-col items-center gap-2 text-center">
        <Mascot pose="day-off" className="w-44" />
        <p className="max-w-72 font-display text-headline-md tracking-tight text-balance text-on-surface">
          Hoje é dia de descanso merecido!
        </p>
        <p className="font-display text-label-lg font-extrabold text-tertiary">Seu streak está protegido.</p>
      </div>

      <PageSection title="Como funciona o Day Off" icon={<ShieldCheck className="size-5 text-tertiary" aria-hidden />}>
        <Card>
          <ul className="flex flex-col gap-3">
            <HowItem icon={<Flame className="size-4" aria-hidden />} iconClass="bg-primary-soft text-coral-accent">
              Protege sua sequência (streak) de hoje
            </HowItem>
            <HowItem icon={<Sparkles className="size-4" aria-hidden />} iconClass="bg-tertiary-container text-tertiary">
              Vale 0 pontos e não precisa de foto
            </HowItem>
            <HowItem icon={<RefreshCw className="size-4" aria-hidden />} iconClass="bg-success-container text-success">
              Se você acabar treinando hoje, o Day Off é estornado automaticamente
            </HowItem>
          </ul>
        </Card>
      </PageSection>

      <PageSection title="Motivo" aside="Opcional">
        <Card>
          <TextArea
            aria-label="Motivo do Day Off (opcional)"
            placeholder="Ex: Descanso muscular, viagem, imprevisto…"
            maxLength={200}
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
          />
        </Card>
      </PageSection>
    </div>
  )
}
