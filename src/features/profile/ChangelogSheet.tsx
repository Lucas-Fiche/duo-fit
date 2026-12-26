import { Button, cardClasses, Sheet } from '@/components/ui'
import {
  APP_VERSION,
  CHANGE_GROUPS,
  CHANGELOG,
  formatChangelogDate,
  type ChangeKind,
  type ChangelogEntry,
} from '@/constants/changelog'
import { cn } from '@/lib/cn'

/** Cor do marcador de cada grupo: roxo, turquesa e coral. */
const MARKER_COLORS: Record<ChangeKind, string> = {
  Novidade: 'bg-tertiary',
  Melhoria: 'bg-secondary',
  Correção: 'bg-primary',
}

/** Perfil → "Versões e novidades": todas as versões, da mais recente para a mais antiga. */
export function ChangelogSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet
      title="Versões e novidades"
      description={`Você está na versão ${APP_VERSION}.`}
      onClose={onClose}
      fullHeight
      footer={
        <Button variant="outline" fullWidth onClick={onClose}>
          Fechar
        </Button>
      }
    >
      <ol className="flex flex-col gap-4">
        {CHANGELOG.map((entry) => (
          <li key={entry.version}>
            <VersionCard entry={entry} isCurrent={entry.version === APP_VERSION} />
          </li>
        ))}
      </ol>
    </Sheet>
  )
}

/** Card neutro de uma versão; a atual ganha só um filete roxo no topo e o "Atual". */
function VersionCard({ entry, isCurrent }: { entry: ChangelogEntry; isCurrent: boolean }) {
  return (
    <article className={cardClasses({ className: 'relative flex flex-col gap-4 overflow-hidden p-4' })}>
      {isCurrent && <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-tertiary" />}
      <header className="flex flex-col gap-0.5">
        <div className="flex items-baseline gap-2">
          <h3 className="font-display text-title-md font-extrabold text-on-surface tabular-nums">v{entry.version}</h3>
          {isCurrent && (
            <span className="inline-flex items-center gap-1.5 self-center font-display text-xs font-bold text-tertiary">
              <span aria-hidden className="size-2 rounded-full bg-tertiary" />
              Atual
            </span>
          )}
          {entry.date && (
            <time dateTime={entry.date} className="ml-auto text-body-sm text-on-surface-variant tabular-nums">
              {formatChangelogDate(entry.date)}
            </time>
          )}
        </div>
        <p className="font-display text-body-md font-bold text-on-surface">{entry.title}</p>
      </header>

      {CHANGE_GROUPS.map(({ kind, title }) => {
        const items = entry.changes.filter((change) => change.kind === kind)
        if (items.length === 0) return null
        return (
          <section key={kind} className="flex flex-col gap-2">
            <h4 className="font-display text-[11px] font-bold tracking-wider text-on-surface-variant uppercase">
              {title}
            </h4>
            <ul className="flex flex-col gap-2">
              {items.map((change) => (
                <li key={change.text} className="flex items-start gap-2.5 text-body-md text-on-surface">
                  <span aria-hidden className={cn('mt-2 size-1.5 shrink-0 rounded-full', MARKER_COLORS[kind])} />
                  <span>{change.text}</span>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </article>
  )
}
