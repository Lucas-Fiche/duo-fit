import { Button, Sheet } from '@/components/ui'
import { APP_VERSION, CHANGELOG, type ChangeKind, type ChangelogEntry } from '@/constants/changelog'
import { cn } from '@/lib/cn'

/** Cor da etiqueta de cada tipo de mudança (texto + fundo + borda). */
const KIND_STYLES: Record<ChangeKind, string> = {
  Novidade: 'border-tertiary-line bg-tertiary-soft text-tertiary',
  Melhoria: 'border-teal-line bg-secondary-soft text-secondary',
  Correção: 'border-coral-line bg-primary-soft text-primary',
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

function VersionCard({ entry, isCurrent }: { entry: ChangelogEntry; isCurrent: boolean }) {
  return (
    <article
      className={cn(
        'flex flex-col gap-3 rounded-2xl border-2 border-b-4 p-4',
        isCurrent ? 'border-tertiary-line bg-surface-container-lowest' : 'border-stroke bg-surface-container-lowest',
      )}
    >
      <header className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-title-md font-extrabold text-on-surface tabular-nums">v{entry.version}</h3>
          {isCurrent && (
            <span className="rounded-full bg-tertiary px-2 py-0.5 font-display text-label-sm font-extrabold text-white">
              Versão atual
            </span>
          )}
          {entry.date && <span className="ml-auto text-body-sm text-on-surface-variant tabular-nums">{entry.date}</span>}
        </div>
        <p className="font-display text-body-md font-bold text-on-surface">{entry.title}</p>
      </header>
      <ul className="flex flex-col gap-2.5">
        {entry.changes.map((change) => (
          <li key={change.text} className="flex items-start gap-2 text-body-md text-on-surface">
            <span
              className={cn(
                'mt-px shrink-0 rounded-full border-2 px-1.5 py-px font-display text-[11px] leading-4 font-extrabold',
                KIND_STYLES[change.kind],
              )}
            >
              {change.kind}
            </span>
            <span>{change.text}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}
