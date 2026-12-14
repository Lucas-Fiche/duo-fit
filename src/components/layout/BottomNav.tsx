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
          'group flex flex-1 flex-col items-center justify-center gap-0.5 font-display text-[11px] font-extrabold',
          'transition-colors duration-[120ms] active:scale-95',
          isActive ? 'text-primary' : 'text-on-surface-variant/80 hover:text-on-surface',
        )
      }
    >
      {({ isActive }) => (
        <>
          {/* Aba ativa: ícone num "chip" coral bem suave, sem disputar com o "+". */}
          <span
            className={cn(
              'inline-flex h-7 w-11 items-center justify-center rounded-xl transition-colors duration-[120ms]',
              isActive && 'bg-primary-soft',
            )}
          >
            <Icon className="size-[22px]" aria-hidden />
          </span>
          {label}
        </>
      )}
    </NavLink>
  )
}

/** Navegação inferior fixa: 4 abas + botão central "+" (Novo Check-in). */
export function BottomNav() {
  return (
    <nav
      aria-label="Navegação principal"
      className="pb-nav-safe fixed inset-x-0 bottom-0 z-20 border-t-2 border-stroke bg-surface-container-lowest"
    >
      <div className="mx-auto flex h-(--nav-height) max-w-md items-stretch px-2">
        {LEFT_TABS.map((tab) => (
          <TabLink key={tab.to} {...tab} />
        ))}

        {/* Espaço fixo do "+", que sobe --fab-rise acima da barra; a borda
            branca "recorta" a linha do topo da navegação. */}
        <div className="flex w-20 shrink-0 items-start justify-center">
          <Link
            to="/check-in"
            aria-label="Novo check-in"
            className={cn(
              '-mt-(--fab-rise) inline-flex size-16 items-center justify-center rounded-full',
              'border-4 border-surface-container-lowest bg-coral text-white',
              // Volume tátil por dentro do círculo (base mais escura embaixo) e um
              // contorno de 2px na cor da borda da barra, que "recorta" a linha do topo.
              'shadow-[inset_0_-4px_0_0_var(--color-coral-shade),0_0_0_2px_var(--color-stroke)]',
              'transition duration-[120ms] ease-out hover:brightness-105 active:scale-95',
              'active:shadow-[inset_0_-1px_0_0_var(--color-coral-shade),0_0_0_2px_var(--color-stroke)]',
            )}
          >
            <Plus className="size-8" strokeWidth={3} aria-hidden />
          </Link>
        </div>

        {RIGHT_TABS.map((tab) => (
          <TabLink key={tab.to} {...tab} />
        ))}
      </div>
    </nav>
  )
}
