/** Ambiente de testes? Vem do build (VITE_APP_ENV); em produção é sempre falso. */
export const IS_DEV_ENV = import.meta.env.VITE_APP_ENV === 'development'

/**
 * Oferecer o Duelo entre Casais ao criar um desafio? Por enquanto, só no
 * ambiente de testes. Para lançar em produção, troque por `true` (ou remova a
 * constante). Convites e desafios já criados funcionam nos dois ambientes.
 */
export const COUPLES_DUEL_ENABLED = IS_DEV_ENV
