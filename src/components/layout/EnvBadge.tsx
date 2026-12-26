/** Ambiente de testes? Vem do build (VITE_APP_ENV); em produção é sempre falso. */
const IS_DEV_ENV = import.meta.env.VITE_APP_ENV === 'development'

/**
 * Etiqueta "DEV" fixa no canto superior direito, só no ambiente de testes:
 * deixa claro que os dados ali não são os de produção. Não recebe toques.
 */
export function EnvBadge() {
  if (!IS_DEV_ENV) return null
  return (
    <span
      aria-label="Ambiente de testes"
      role="note"
      className="pointer-events-none fixed top-[calc(env(safe-area-inset-top)+6px)] right-2 z-[55] rounded-full border-2 border-b-[3px] border-gold-shade bg-gold px-2 py-px font-display text-[10px] leading-4 font-black tracking-wider text-white select-none"
    >
      DEV
    </span>
  )
}
