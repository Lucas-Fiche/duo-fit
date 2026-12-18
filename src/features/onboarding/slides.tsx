import type { ReactNode } from 'react'
import { CoupleVisual, DisputeVisual, HabitsVisual } from './SlideVisuals'

export type SlideAccent = 'coral' | 'teal' | 'tertiary'

export type InfoSlide = { key: string; accent: SlideAccent; visual: ReactNode; title: string; text: string }

/** Os 3 slides de apresentação (o de instalação é montado à parte, conforme o aparelho). */
export const INFO_SLIDES: InfoSlide[] = [
  {
    key: 'disputa',
    accent: 'coral',
    visual: <DisputeVisual />,
    title: 'Dispute no X1. Vença em dupla.',
    text: 'Cada categoria pontua 1x por dia no placar competitivo. Treinos extras no mesmo dia continuam somando para a Meta Cooperativa de vocês.',
  },
  {
    key: 'habitos',
    accent: 'teal',
    visual: <HabitsVisual />,
    title: 'Água e Dieta no ritmo do dia',
    text: 'Marque suas garrafinhas de 500 ml sem precisar de foto: sua meta é calculada pelo seu peso privado e pontua ao bater 100%. Dieta 100% vale com foto ou print.',
  },
  {
    key: 'casal',
    accent: 'tertiary',
    visual: <CoupleVisual />,
    title: 'Evoluam juntos e desbloqueiem medalhas',
    text: 'Treinos feitos em casal ganham selo especial no feed e bônus na meta. Acompanhe o progresso no Livro de Conquistas pelo botão flutuante no Diário.',
  },
]

/** Cor do ponto ativo do indicador, por slide. */
export const DOT_COLOR: Record<SlideAccent, string> = {
  coral: 'bg-coral',
  teal: 'bg-teal-accent',
  tertiary: 'bg-tertiary',
}
