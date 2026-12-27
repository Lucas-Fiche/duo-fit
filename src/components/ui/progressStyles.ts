import type { PartnerColor } from '@/types/domain'

/**
 * Acabamento 3D das barras de progresso grossas (Meta Cooperativa, cabo de
 * guerra do Placar e Livro de Conquistas). Ficam aqui para as três serem
 * idênticas: mesma trilha, mesmas cores, mesmo relevo e mesmo brilho
 * (o brilho é o <ProgressGloss>).
 */

/** Trilha cinza em pílula, 16px. O overflow-hidden recorta as fatias e o brilho nos cantos redondos. */
export const PROGRESS_TRACK = 'h-4 overflow-hidden rounded-full bg-surface-container-high'

/** Relevo das fatias: sombra interna de 3px na base, como o "chão" dos botões 3D. */
export const PROGRESS_FILL_DEPTH = 'shadow-[inset_0_-3px_0_rgb(0_0_0/0.12)]'

/** Abaixo disso (em %) o brilho ficaria só um ponto: melhor não mostrar. */
export const GLOSS_MIN_PERCENT = 8

/** Cor sólida de cada pessoa ou casal nas barras (a mesma na Meta Cooperativa e no cabo de guerra). */
export const PARTNER_FILL: Record<PartnerColor, string> = {
  coral: 'bg-coral-accent',
  teal: 'bg-teal-accent',
  blue: 'bg-blue-accent',
}

/** Roxo do bônus da Meta Cooperativa (também a barra do Livro de Conquistas). */
export const COOP_FILL = 'bg-tertiary'
