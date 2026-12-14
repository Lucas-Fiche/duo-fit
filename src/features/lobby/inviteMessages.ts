import type { InviteStatus } from '@/services/challenges.service'

/** Textos para quando o link de convite não serve mais (logado ou não). */
type Unavailable = Exclude<InviteStatus, 'open'> | 'badFormat'

export const INVITE_UNAVAILABLE: Record<Unavailable, { title: string; body: string }> = {
  full: {
    title: 'Este convite já foi utilizado',
    body: 'O desafio já está completo: cada desafio é só para duas pessoas. Peça um novo convite ou crie o seu.',
  },
  cancelled: {
    title: 'Este desafio foi cancelado',
    body: 'O convite deixou de funcionar. Peça um novo código para quem te convidou ou crie o seu desafio.',
  },
  ended: {
    title: 'Este desafio já terminou',
    body: 'Não dá mais para entrar nele. Que tal criar um desafio novo?',
  },
  badFormat: {
    title: 'Código inválido',
    body: 'O código de convite tem 6 letras ou números (ex.: FIT24K), sem símbolos nem barras. Confira com seu parceiro.',
  },
  invalid: {
    title: 'Código inválido',
    body: 'Não encontramos nenhum desafio com esse código. Confira com seu parceiro.',
  },
}
