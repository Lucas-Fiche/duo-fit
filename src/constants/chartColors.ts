import type { PartnerColor } from '@/types/domain'

/**
 * Cores dos gráficos em hex: atributos SVG (stroke/fill) não leem
 * variáveis CSS de forma confiável. Valores iguais aos tokens do index.css.
 *
 * Coral, turquesa e azul foram validados juntos para daltonismo (ΔE ≥ 9) e
 * contraste (≥ 3:1 sobre branco). São as mesmas cores das barras da Home. A cor
 * segue a pessoa (ou o casal), nunca a posição no placar.
 */
export const SERIES_COLORS: Record<PartnerColor, string> = {
  coral: '#f26444', // --color-coral-accent
  teal: '#0d9488', // --color-teal-accent
  blue: '#2563eb', // --color-blue-accent
}

/**
 * Segunda pessoa de cada casal nos gráficos por pessoa do Duelo entre Casais:
 * o tom escuro da cor do casal (o par fica junto e ainda dá para separar os dois).
 */
export const SERIES_SHADES: Record<PartnerColor, string> = {
  coral: '#a53a1e',
  teal: '#0b5f58',
  blue: '#1e3a9e',
}

export const CHART_COLORS = {
  grid: '#e1e3e4', // --color-outline-variant
  axisText: '#5c5f60', // --color-on-surface-variant
  surface: '#ffffff', // --color-surface-container-lowest
}
