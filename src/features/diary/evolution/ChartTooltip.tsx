import type { ReactNode } from 'react'

/** Caixinha do tooltip dos gráficos (texto sempre na cor de texto, nunca na da série). */
export function ChartTooltip({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 shadow-card">
      <p className="text-label-sm text-on-surface-variant">{title}</p>
      <div className="text-label-lg text-on-surface">{children}</div>
    </div>
  )
}

/** Bolinha colorida que identifica a pessoa (legenda e tooltip). */
export function SeriesDot({ color }: { color: string }) {
  return <span aria-hidden className="inline-block size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />
}
