import { useEffect } from 'react'
import bookUrl from '@/assets/brand/achievements-book.webp'
import { useAchievementBook } from '@/hooks/useAchievements'
import { cn } from '@/lib/cn'
import { whenIdle } from '@/lib/idle'
import { preloadMedals } from './preloadMedals'

/**
 * Botão flutuante do Diário (canto inferior direito, acima da navegação)
 * que abre o Livro de Conquistas. O selo mostra quantas já foram
 * desbloqueadas (ex.: 4/12).
 *
 * Posição: altura da navegação + área segura do iPhone + 16px. Em telas
 * largas, acompanha a coluna central do app (max-w-md = 28rem).
 */
export function AchievementsFab({ onOpen }: { onOpen: () => void }) {
  const { data: book } = useAchievementBook()
  // Com o Diário aberto e o navegador ocioso, já prepara as medalhas do Livro.
  useEffect(() => whenIdle(preloadMedals), [])
  const label = book
    ? `Abrir Livro de Conquistas (${book.unlocked} de ${book.total} desbloqueadas)`
    : 'Abrir Livro de Conquistas'

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={label}
      className={cn(
        'fixed z-10 inline-flex size-16 items-center justify-center rounded-full',
        'right-[max(1rem,calc((100vw-28rem)/2+1rem))] bottom-[calc(var(--nav-height)+var(--nav-safe)+1rem)]',
        'border-2 border-b-4 border-stroke bg-surface-container-lowest shadow-[0_6px_16px_-4px_rgb(25_28_29/0.25)]',
        'transition duration-[120ms] ease-out active:translate-y-0.5 active:border-b-2',
      )}
    >
      <img
        src={bookUrl}
        alt=""
        width={44}
        height={44}
        decoding="async"
        draggable={false}
        className="size-11 select-none"
      />
      {book && (
        <span
          aria-hidden
          className="absolute -top-1.5 -right-1.5 rounded-full border-2 border-surface-container-lowest bg-tertiary px-1.5 py-0.5 font-display text-[11px] leading-none font-black text-white tabular-nums"
        >
          {book.unlocked}/{book.total}
        </span>
      )}
    </button>
  )
}
