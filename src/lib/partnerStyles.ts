import type { PartnerColor } from '@/types/domain'

/**
 * Classes Tailwind de cada parceiro.
 * Ficam escritas por extenso para o Tailwind encontrá-las ao gerar o CSS
 * (ele não entende classes montadas dinamicamente como `bg-${cor}`).
 */
export const PARTNER_STYLES: Record<
  PartnerColor,
  { text: string; softBg: string; ring: string; solid: string; accentText: string }
> = {
  coral: {
    text: 'text-primary',
    softBg: 'bg-primary-soft',
    ring: 'ring-coral-accent',
    solid: 'bg-coral text-white',
    accentText: 'text-coral-accent',
  },
  teal: {
    text: 'text-secondary',
    softBg: 'bg-secondary-soft',
    ring: 'ring-teal-accent',
    solid: 'bg-teal-accent text-white',
    accentText: 'text-teal-accent',
  },
}
