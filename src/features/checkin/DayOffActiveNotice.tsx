import { Info } from 'lucide-react'

/** Aviso de quem está de Day Off e abre o check-in mesmo assim. */
export function DayOffActiveNotice() {
  return (
    <div className="flex items-start gap-2 rounded-2xl border-2 border-tertiary-line bg-tertiary-soft p-3 text-body-sm text-on-tertiary-container">
      <Info className="mt-px size-4 shrink-0 text-tertiary" aria-hidden />
      Você está de Day Off hoje. Se registrar um treino, o Day Off volta para o seu saldo.
    </div>
  )
}
