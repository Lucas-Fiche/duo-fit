import { Lock } from 'lucide-react'

/** Lembrete de privacidade, igual no card do Perfil e no modal de peso. */
export function PrivateWeightNote() {
  return (
    <p className="flex items-center justify-center gap-1.5 text-body-sm text-on-surface-variant">
      <Lock className="size-3.5 shrink-0" aria-hidden /> Só você vê o seu peso • 100% privado
    </p>
  )
}
