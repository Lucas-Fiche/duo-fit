import { BookOpen, ChevronRight, History, ListChecks, LogOut, Pencil, Sparkles, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { PageSection } from '@/components/layout/PageSection'
import { Card } from '@/components/ui'
import { APP_VERSION } from '@/constants/changelog'
import { cn } from '@/lib/cn'
import { signOut } from '@/services/auth.service'

const rowClass =
  'group flex w-full items-center gap-3 py-3 text-left font-display text-title-md tracking-tight text-on-surface first:pt-0 last:pb-0'

type RowContentProps = { icon: LucideIcon; label: string; danger?: boolean; badge?: string }

/** Linha de menu: ícone num quadradinho, texto, selo opcional e seta. `danger` pinta de vermelho (Sair). */
function RowContent({ icon: Icon, label, danger = false, badge }: RowContentProps) {
  return (
    <>
      <span
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-md',
          danger ? 'bg-error-container text-error' : 'bg-surface-container-low text-on-surface-variant',
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <span className={cn('flex-1 group-hover:underline', danger && 'text-error')}>{label}</span>
      {badge && <span className="text-xs font-bold text-on-surface-variant tabular-nums">{badge}</span>}
      {!danger && <ChevronRight className="size-5 text-on-surface-variant" aria-hidden />}
    </>
  )
}

type Props = { onEditProfile: () => void; onOpenTutorial: () => void; onOpenChangelog: () => void }

/** "Conta e Desafio": editar perfil, regras, histórico, tutorial, versões e sair. */
export function AccountLinksCard({ onEditProfile, onOpenTutorial, onOpenChangelog }: Props) {
  return (
    <PageSection title="Conta e Desafio">
      <Card>
        <nav aria-label="Conta e Desafio" className="flex flex-col divide-y-2 divide-stroke">
          <button type="button" onClick={onEditProfile} className={rowClass}>
            <RowContent icon={Pencil} label="Editar perfil" />
          </button>
          <Link to="/regras" className={rowClass}>
            <RowContent icon={ListChecks} label="Regras do desafio atual" />
          </Link>
          <Link to="/historico" className={rowClass}>
            <RowContent icon={History} label="Histórico de desafios" />
          </Link>
          <button type="button" onClick={onOpenTutorial} className={rowClass}>
            <RowContent icon={BookOpen} label="Ver tutorial" />
          </button>
          <button type="button" onClick={onOpenChangelog} className={rowClass}>
            <RowContent icon={Sparkles} label="Versões e novidades" badge={`v${APP_VERSION}`} />
          </button>
          <button type="button" onClick={() => void signOut()} className={rowClass}>
            <RowContent icon={LogOut} label="Sair da conta" danger />
          </button>
        </nav>
      </Card>
    </PageSection>
  )
}
