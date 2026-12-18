import { Check, Clock, Shield } from 'lucide-react'

/** Ícone + fundo do círculo de status, iguais nas duas linhas. */
export const DONE_ICON = {
  icon: <Check className="size-5 text-success" strokeWidth={3} aria-hidden />,
  iconBg: 'bg-success-container',
}
export const PENDING_ICON = {
  icon: <Clock className="size-5 text-outline" aria-hidden />,
  iconBg: 'bg-surface-container-low',
}
export const DAY_OFF_ICON = {
  icon: <Shield className="size-5 text-tertiary" aria-hidden />,
  iconBg: 'bg-tertiary-container',
}
