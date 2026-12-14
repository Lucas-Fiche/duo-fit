import type { ReactNode } from 'react'

type SettingRowProps = {
  title: string
  description?: string
  /** Controle à direita (interruptor, seta). */
  control: ReactNode
}

/** Linha de ajuste: texto à esquerda e controle à direita. */
export function SettingRow({ title, description, control }: SettingRowProps) {
  return (
    <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-title-md tracking-tight text-on-surface">{title}</span>
        {description && <span className="text-body-sm text-on-surface-variant">{description}</span>}
      </div>
      {control}
    </div>
  )
}
