import { LogOut } from 'lucide-react'
import { signOut } from '@/services/auth.service'

/** Saída discreta no canto das telas sem as abas (Lobby e Sala de espera). */
export function SignOutButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => void signOut()}
      className="inline-flex items-center gap-1 font-display text-label-lg font-extrabold text-on-surface-variant hover:text-primary"
    >
      <LogOut className="size-4" aria-hidden />
      {label}
    </button>
  )
}
