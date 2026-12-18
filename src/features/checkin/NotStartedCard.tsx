import { CalendarClock } from 'lucide-react'
import { Card } from '@/components/ui'
import { formatDateBR } from '@/lib/dates'

/** Antes do primeiro dia do desafio os check-ins ficam fechados. */
export function NotStartedCard({ startDate }: { startDate: string }) {
  return (
    <Card className="flex flex-col items-center gap-2 py-8 text-center">
      <CalendarClock className="size-8 text-primary" aria-hidden />
      <p className="font-display text-title-md">O desafio começa em {formatDateBR(startDate)}</p>
      <p className="text-body-sm text-on-surface-variant">Os check-ins são liberados a partir desse dia.</p>
    </Card>
  )
}
