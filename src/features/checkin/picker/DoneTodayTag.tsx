import { CircleCheck } from 'lucide-react'

/** "Feito hoje" nas opções que já têm check-in no dia. */
export function DoneTodayTag() {
  return (
    <span className="inline-flex items-center gap-1 text-body-sm font-medium text-success">
      <CircleCheck className="size-3.5" aria-hidden /> Feito hoje
    </span>
  )
}
