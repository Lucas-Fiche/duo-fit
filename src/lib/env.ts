/** Ambiente de testes? Vem do build (VITE_APP_ENV); em produção é sempre falso. */
export const IS_DEV_ENV = import.meta.env.VITE_APP_ENV === 'development'

/**
 * Oferecer o Duelo entre Casais ao criar um desafio (e citá-lo no tutorial)?
 * Lançado na 1.1.0. Com `false`, só a criação some: convites e desafios já
 * criados continuam funcionando.
 */
export const COUPLES_DUEL_ENABLED: boolean = true
