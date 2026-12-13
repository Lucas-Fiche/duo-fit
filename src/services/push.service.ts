import { AppError } from '@/lib/errors'
import { supabase } from '@/lib/supabase'

/**
 * Notificações push no navegador.
 *
 * Passo a passo de "ativar":
 *   1. pedir permissão ao usuário (Notification.requestPermission);
 *   2. pedir ao navegador uma inscrição (pushManager.subscribe) usando a
 *      nossa chave pública VAPID;
 *   3. salvar endpoint + chaves no banco (RPC register_push_subscription).
 * Depois disso o servidor consegue mandar mensagens para este aparelho.
 */

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY

export type PushSupport = 'supported' | 'unsupported' | 'ios-needs-install' | 'not-configured'

function isIos(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

function isStandalone(): boolean {
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return iosStandalone || window.matchMedia('(display-mode: standalone)').matches
}

export function getPushSupport(): PushSupport {
  if (!VAPID_PUBLIC_KEY) return 'not-configured'
  // No iPhone o push só existe com o app instalado na Tela de Início.
  if (isIos() && !isStandalone()) return 'ios-needs-install'
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return 'unsupported'
  return 'supported'
}

/** Texto técnico curto do erro, para aparecer entre parênteses e ajudar no diagnóstico. */
function describe(error: unknown): string {
  if (error instanceof Error) return `${error.name}: ${error.message}`
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const { code, message } = error as { code?: string; message: string }
    return code ? `${code}: ${message}` : message
  }
  return String(error)
}

/**
 * A chave VAPID vem em base64url; o navegador quer os bytes.
 * Uma chave pública válida tem 65 bytes e começa com 0x04 (ponto da curva P-256).
 */
function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const clean = value.trim().replace(/^["']|["']$/g, '') // tolera espaço/aspas coladas por engano
  let raw: string
  try {
    const base64 = (clean + '='.repeat((4 - (clean.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')
    raw = atob(base64)
  } catch {
    raw = ''
  }
  const bytes = new Uint8Array(new ArrayBuffer(raw.length))
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  if (bytes.length !== 65 || bytes[0] !== 4) {
    throw new AppError(
      `A chave pública VAPID configurada é inválida (${clean.length} caracteres). Confira se VT_VAPID_PUBLIC_KEY na Vercel tem a Public Key inteira, sem aspas nem espaços.`,
    )
  }
  return bytes
}

function sameKey(a: ArrayBuffer | null, b: Uint8Array): boolean {
  if (!a || a.byteLength !== b.byteLength) return false
  const view = new Uint8Array(a)
  return view.every((byte, i) => byte === b[i])
}

/** Espera o service worker ficar pronto (com limite: em `npm run dev` ele não existe). */
async function getRegistration(): Promise<ServiceWorkerRegistration> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(
      () => reject(new AppError('O app ainda está carregando. Feche e abra de novo e tente outra vez.')),
      10_000,
    ),
  )
  return Promise.race([navigator.serviceWorker.ready, timeout])
}

async function saveSubscription(subscription: PushSubscription): Promise<void> {
  const { endpoint, keys } = subscription.toJSON()
  if (!endpoint || !keys?.p256dh || !keys.auth) throw new AppError('O navegador devolveu uma inscrição inválida.')
  const { error } = await supabase.rpc('register_push_subscription', {
    p_endpoint: endpoint,
    p_p256dh: keys.p256dh,
    p_auth: keys.auth,
    p_user_agent: navigator.userAgent,
  })
  if (error) throw new AppError(`Não foi possível salvar este aparelho no servidor (${describe(error)}).`)
}

/** Este aparelho está inscrito? (sem pedir nada ao usuário) */
export async function getCurrentSubscription(): Promise<PushSubscription | null> {
  const registration = await navigator.serviceWorker.getRegistration()
  return (await registration?.pushManager.getSubscription()) ?? null
}

/** Ativa as notificações neste aparelho. Precisa ser chamado num toque do usuário. */
export async function enablePush(): Promise<void> {
  try {
    await enablePushSteps()
  } catch (error) {
    if (error instanceof AppError) throw error
    throw new AppError(`Não foi possível ativar as notificações (${describe(error)}).`)
  }
}

async function enablePushSteps(): Promise<void> {
  if (!VAPID_PUBLIC_KEY) throw new AppError('Notificações não configuradas.')

  const serverKey = base64UrlToBytes(VAPID_PUBLIC_KEY)
  const permission = await Notification.requestPermission()
  if (permission === 'denied') {
    throw new AppError('Você bloqueou as notificações. Libere nas configurações do navegador e tente de novo.')
  }
  if (permission !== 'granted') throw new AppError('Permissão não concedida.')

  const registration = await getRegistration()
  let subscription = await registration.pushManager.getSubscription()

  // Inscrição antiga feita com outra chave VAPID não funciona mais: refaz.
  if (subscription && !sameKey(subscription.options.applicationServerKey, serverKey)) {
    await subscription.unsubscribe()
    subscription = null
  }

  if (!subscription) {
    try {
      subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: serverKey })
    } catch (error) {
      throw new AppError(`O serviço de notificações do celular recusou a inscrição (${describe(error)}).`)
    }
  }
  await saveSubscription(subscription)
}

/** Desativa as notificações neste aparelho (apaga do banco e do navegador). */
export async function disablePush(): Promise<void> {
  const subscription = await getCurrentSubscription()
  if (!subscription) return
  const { error } = await supabase.rpc('unregister_push_subscription', { p_endpoint: subscription.endpoint })
  if (error) throw error
  await subscription.unsubscribe()
}

/**
 * Reenvia a inscrição atual ao banco. Usado ao abrir o Perfil: se outra
 * conta usou este navegador antes, o aparelho volta a ser desta conta.
 */
export async function syncPushSubscription(subscription: PushSubscription): Promise<void> {
  if (Notification.permission === 'granted') await saveSubscription(subscription)
}

/** Manda uma notificação de teste para os meus aparelhos. */
export async function sendTestPush(): Promise<void> {
  const { error } = await supabase.rpc('send_test_push')
  if (error) throw new AppError(`Não foi possível pedir o teste ao servidor (${describe(error)}).`)
}

/**
 * Ao sair da conta, este aparelho para de receber avisos dela.
 * Melhor esforço com limite de tempo: nunca impede o logout.
 */
export async function unregisterDeviceOnSignOut(): Promise<void> {
  if (!('serviceWorker' in navigator)) return
  const work = disablePush().catch(() => undefined)
  await Promise.race([work, new Promise((resolve) => setTimeout(resolve, 3000))])
}
