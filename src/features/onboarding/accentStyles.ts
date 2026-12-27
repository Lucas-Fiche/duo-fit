import type { ButtonVariant } from '@/components/ui/buttonStyles'
import type { SlideAccent } from './slideTypes'

/**
 * Cor de cada slide: halo atrás da arte, selo dos ícones, botão principal
 * (variante tátil já existente) e ponto ativo do indicador.
 */
export const ACCENT_STYLES: Record<SlideAccent, { halo: string; badge: string; button: ButtonVariant; dot: string }> = {
  coral: {
    halo: 'from-coral-line/80 via-primary-soft/60',
    badge: 'bg-primary-soft text-coral',
    button: 'primary',
    dot: 'bg-coral',
  },
  teal: {
    halo: 'from-teal-line/80 via-secondary-soft/60',
    badge: 'bg-secondary-soft text-teal-accent',
    button: 'secondary',
    dot: 'bg-teal-accent',
  },
  tertiary: {
    halo: 'from-tertiary-line/80 via-tertiary-soft/60',
    badge: 'bg-tertiary-soft text-tertiary',
    button: 'cooperative',
    dot: 'bg-tertiary',
  },
}
