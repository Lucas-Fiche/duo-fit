import type { PartnerColor } from '@/types/domain'

/**
 * Classes Tailwind de cada pessoa (ou casal, no Duelo entre Casais).
 * Ficam escritas por extenso para o Tailwind encontrá-las ao gerar o CSS
 * (ele não entende classes montadas dinamicamente como `bg-${cor}`).
 */
export const PARTNER_STYLES: Record<
  PartnerColor,
  { text: string; softBg: string; border: string; ring: string; solid: string; accentText: string }
> = {
  coral: {
    text: 'text-primary',
    softBg: 'bg-primary-soft',
    border: 'border-coral-accent',
    ring: 'ring-coral-accent',
    solid: 'bg-coral text-white',
    accentText: 'text-coral-accent',
  },
  teal: {
    text: 'text-secondary',
    softBg: 'bg-secondary-soft',
    border: 'border-teal-accent',
    ring: 'ring-teal-accent',
    solid: 'bg-teal-accent text-white',
    accentText: 'text-teal-accent',
  },
  blue: {
    text: 'text-blue',
    softBg: 'bg-blue-soft',
    border: 'border-blue-accent',
    ring: 'ring-blue-accent',
    solid: 'bg-blue-accent text-white',
    accentText: 'text-blue-accent',
  },
}
