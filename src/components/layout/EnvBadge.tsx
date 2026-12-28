import { IS_DEV_ENV } from '@/lib/env'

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
      // Com um modal aberto (dialog nativo, sempre por cima de tudo), a etiqueta sairia borrada pelo fundo: some.
      className="pointer-events-none fixed top-[calc(env(safe-area-inset-top)+6px)] right-2 z-[55] rounded-[6px] border border-amber-500/70 bg-amber-400 px-2 py-0.5 font-display text-[10px] leading-none font-extrabold tracking-widest text-amber-950 uppercase shadow-sm select-none [:root:has(dialog[open])_&]:invisible"
    >
      DEV
    </span>
  )
}
