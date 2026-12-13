import { formatDateBR } from '@/lib/dates'
import type { ChallengeResult } from '@/services/result.service'
import { Confetti } from './Confetti'

/** Topo da tela: confete, "Desafio encerrado!", nome e período. */
export function ResultHero({ result }: { result: ChallengeResult }) {
  return (
    <header className="relative flex flex-col items-center gap-1 px-4 pt-8 pb-2 text-center">
      <Confetti />
      <span aria-hidden className="text-[44px] leading-none">
        🎉
      </span>
      <h1 className="text-headline-lg text-on-surface">Desafio encerrado!</h1>
      <p className="text-body-md text-on-surface-variant">
        “{result.name}” • {formatDateBR(result.start_date)} a {formatDateBR(result.end_date)}
      </p>
    </header>
  )
}
