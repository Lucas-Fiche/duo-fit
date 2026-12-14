import type { PartnerColor } from '@/types/domain'

/**
 * Classes Tailwind de cada parceiro.
 * Ficam escritas por extenso para o Tailwind encontrá-las ao gerar o CSS
 * (ele não entende classes montadas dinamicamente como `bg-${cor}`).
 */
export const PARTNER_STYLES: Record<
  PartnerColor,
  { text: string; softBg: string; ring: string; solid: string; accentText: string; tile: string }
> = {
  coral: {
    text: 'text-primary',
    softBg: 'bg-primary-soft',
    ring: 'ring-coral-accent',
    solid: 'bg-coral text-white',
    accentText: 'text-coral-accent',
    // Fundo pastel bem suave + borda nítida na mesma cor (placar da Home)
    tile: 'bg-primary-soft border-coral-line',
  },
  teal: {
    text: 'text-secondary',
    softBg: 'bg-secondary-soft',
    ring: 'ring-teal-accent',
    solid: 'bg-teal-accent text-white',
    accentText: 'text-teal-accent',
    tile: 'bg-secondary-soft border-teal-line',
  },
}
