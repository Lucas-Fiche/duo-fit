import { formatDateBR } from '@/lib/dates'
import type { ChallengeResult } from '@/services/result.service'
import { Confetti } from '@/components/brand/Confetti'

/** Topo da tela: confete, "Desafio encerrado!", nome e período. */
export function ResultHero({ result }: { result: ChallengeResult }) {
  return (
    <header className="relative flex flex-col items-center gap-1 px-4 pt-8 pb-2 text-center">
      <Confetti />
      <span aria-hidden className="text-[52px] leading-none">
        🎉
      </span>
      <h1 className="mt-1 font-display text-[32px] leading-[38px] font-black tracking-tight text-on-surface">
        Desafio encerrado!
      </h1>
      <p className="font-display text-title-md text-on-surface">{`“${result.name}”`}</p>
      <p className="text-body-sm text-on-surface-variant">
        {`${formatDateBR(result.start_date)} a ${formatDateBR(result.end_date)}`}
      </p>
    </header>
  )
}
