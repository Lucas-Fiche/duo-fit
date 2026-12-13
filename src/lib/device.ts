/**
 * Detecção do aparelho e do navegador, usada pela instalação do app e
 * pelas notificações push.
 */

/** iPhone, iPod ou iPad. O iPad recente se apresenta como Mac, mas tem tela touch. */
export function isIos(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

/** O app foi aberto pelo ícone da tela inicial (instalado), e não numa aba do navegador. */
export function isStandalone(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches
}

/**
 * Navegador em uso no iPhone/iPad:
 *  - safari: instala pelo Compartilhar, na barra do Safari;
 *  - other: Chrome, Firefox, Edge… também instalam pelo Compartilhar (iOS 16.4+),
 *    mas o ícone fica em outro lugar;
 *  - in-app: navegador de dentro do Instagram/Facebook, que não instala.
 */
export type IosBrowser = 'safari' | 'other' | 'in-app'

export function getIosBrowser(): IosBrowser {
  const ua = navigator.userAgent
  if (/Instagram|FBAN|FBAV|FBIOS|LinkedInApp|Line\//.test(ua)) return 'in-app'
  if (/CriOS|FxiOS|EdgiOS|OPiOS|OPT\//.test(ua)) return 'other'
  return 'safari'
}
