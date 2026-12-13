import { House, Images, ListChecks, Plus, UserRound, type LucideIcon } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { cn } from '@/lib/cn'

type Tab = { to: string; label: string; icon: LucideIcon }

const LEFT_TABS: Tab[] = [
  { to: '/', label: 'Home', icon: House },
  { to: '/diario', label: 'Diário', icon: Images },
]
const RIGHT_TABS: Tab[] = [
  { to: '/regras', label: 'Regras', icon: ListChecks },
  { to: '/perfil', label: 'Perfil', icon: UserRound },
]

function TabLink({ to, label, icon: Icon }: Tab) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className={({ isActive }) =>
        cn(
          'flex flex-1 flex-col items-center justify-center gap-1 text-label-sm transition-colors duration-[120ms]',
          isActive ? 'text-primary' : 'text-on-surface-variant',
        )
      }
    >
      <Icon className="size-5" aria-hidden />
      {label}
    </NavLink>
  )
}

/** Navegação inferior fixa: 4 abas + botão central "+" (Novo Check-in). */
export function BottomNav() {
  return (
    <nav
      aria-label="Navegação principal"
      className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-outline-variant bg-surface-container-lowest"
    >
      <div className="mx-auto flex h-[72px] max-w-md items-stretch px-2">
        {LEFT_TABS.map((tab) => (
          <TabLink key={tab.to} {...tab} />
        ))}

        <div className="flex flex-1 items-start justify-center">
          <Link
            to="/check-in"
            aria-label="Novo check-in"
            className="-mt-5 inline-flex size-14 items-center justify-center rounded-full bg-primary text-on-primary shadow-fab transition active:scale-95"
          >
            <Plus className="size-7" strokeWidth={2.5} aria-hidden />
          </Link>
        </div>

        {RIGHT_TABS.map((tab) => (
          <TabLink key={tab.to} {...tab} />
        ))}
      </div>
    </nav>
  )
}
