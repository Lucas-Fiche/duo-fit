/**
 * Botão redondo flutuante (Livro de Conquistas no Diário, peso na Home): canto
 * inferior direito, acima da navegação e da área segura do iPhone. Em telas
 * largas, acompanha a coluna central do app (max-w-md = 28rem).
 */
export const FAB_CLASSES =
  'fixed z-10 inline-flex size-16 items-center justify-center rounded-full border-2 border-b-4 ' +
  'right-[max(1rem,calc((100vw-28rem)/2+1rem))] bottom-[calc(var(--nav-height)+var(--nav-safe)+1rem)] ' +
  'transition duration-[120ms] ease-out active:translate-y-0.5 active:border-b-2'
