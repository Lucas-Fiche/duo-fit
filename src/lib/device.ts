/**
 * Detecção do aparelho e do navegador, usada pela instalação do app e
 * pelas notificações push.
 */

/**
 * iPhone, iPod ou iPad. O iPad recente se apresenta como Mac, mas tem tela
 * touch. Chrome/Edge/Firefox de computador (no Mac com toque simulado pelo
 * DevTools, por exemplo) também dizem "MacIntel" com toque: o "Chrome/" ou
 * "Firefox/" no user agent separa esses casos, para não falar de Safari
 * fora do iPhone/iPad.
 */
export function isIos(): boolean {
  const ua = navigator.userAgent
  if (/iPad|iPhone|iPod/.test(ua)) return true
  return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1 && !/Chrome\/|Firefox\//.test(ua)
}

/** Android (celular ou tablet). */
export function isAndroid(): boolean {
  return /Android/.test(navigator.userAgent)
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

/**
 * Navegador de dentro de outro app (WhatsApp, Instagram, Facebook, TikTok…),
 * que não instala PWA. "; wv)" é a marca da WebView do Android.
 */
export function isInAppBrowser(): boolean {
  return /WhatsApp|Instagram|FBAN|FBAV|FBIOS|LinkedInApp|Line\/|MicroMessenger|Twitter|TikTok|musical_ly|Snapchat|; wv\)/.test(
    navigator.userAgent,
  )
}

export function getIosBrowser(): IosBrowser {
  const ua = navigator.userAgent
  if (isInAppBrowser()) return 'in-app'
  if (/CriOS|FxiOS|EdgiOS|OPiOS|OPT\//.test(ua)) return 'other'
  return 'safari'
}
