import { Mascot } from '@/components/brand/Mascot'

/** Faixa roxa (cor do casal) no pé do Status de Hoje quando os dois já treinaram. */
export function DuoCompleteBanner() {
  return (
    <div className="mt-3 flex items-center gap-3 rounded-2xl border border-tertiary-line bg-tertiary-soft px-3.5 py-2.5">
      {/* Caixa fixa de 48px: a imagem cabe inteira, sem distorcer nem pular o layout. */}
      <span className="flex size-12 shrink-0 items-center justify-center">
        <Mascot pose="goal-reached" className="max-h-full w-full object-contain" />
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="font-display text-sm font-extrabold text-on-tertiary-container">Dupla completa hoje</span>
        <span className="text-xs font-medium text-balance text-tertiary">Os dois já garantiram o check-in</span>
      </div>
    </div>
  )
}
