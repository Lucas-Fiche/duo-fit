import type { PartnerColor } from '@/types/domain'

/**
 * Cores dos gráficos em hex: atributos SVG (stroke/fill) não leem
 * variáveis CSS de forma confiável. Valores iguais aos tokens do index.css.
 *
 * Coral × turquesa foi validado para daltonismo (ΔE 9,1) e contraste
 * (≥ 3:1 sobre branco). São as mesmas cores das barras da Home. A cor segue a PESSOA, nunca a posição no placar.
 */
export const SERIES_COLORS: Record<PartnerColor, string> = {
  coral: '#f26444', // --color-coral-accent
  teal: '#0d9488', // --color-teal-accent
}

export const CHART_COLORS = {
  grid: '#e1e3e4', // --color-outline-variant
  axisText: '#5c5f60', // --color-on-surface-variant
  surface: '#ffffff', // --color-surface-container-lowest
}
