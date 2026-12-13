import { ChevronRight, History, ListChecks, LogOut, Pencil, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Card, CardTitle } from '@/components/ui'
import { cn } from '@/lib/cn'
import { signOut } from '@/services/auth.service'

const rowClass =
  'flex w-full items-center gap-3 py-3 text-left text-label-lg text-on-surface first:pt-0 last:pb-0 hover:text-primary'

function RowContent({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <>
      <Icon className="size-5 text-on-surface-variant" aria-hidden />
      <span className="flex-1">{label}</span>
      <ChevronRight className="size-4 text-on-surface-variant" aria-hidden />
    </>
  )
}

/** "Conta e Desafio": editar perfil, regras, histórico e sair. */
export function AccountLinksCard({ onEditProfile }: { onEditProfile: () => void }) {
  return (
    <Card aria-label="Conta e Desafio" className="flex flex-col gap-3">
      <CardTitle>Conta e Desafio</CardTitle>
      <nav className="flex flex-col divide-y divide-outline-variant">
        <button type="button" onClick={onEditProfile} className={rowClass}>
          <RowContent icon={Pencil} label="Editar perfil" />
        </button>
        <Link to="/regras" className={rowClass}>
          <RowContent icon={ListChecks} label="Regras do desafio atual" />
        </Link>
        <Link to="/historico" className={rowClass}>
          <RowContent icon={History} label="Histórico de desafios" />
        </Link>
        <button type="button" onClick={() => void signOut()} className={cn(rowClass, 'text-error hover:text-error')}>
          <LogOut className="size-5" aria-hidden />
          <span className="flex-1">Sair da conta</span>
        </button>
      </nav>
    </Card>
  )
}
