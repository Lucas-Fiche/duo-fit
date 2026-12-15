/**
 * Login com Google pelo Google Identity Services (GIS).
 *
 * Em vez de redirecionar para o Supabase (que mostrava o endereço
 * *.supabase.co), o próprio Google abre um popup com o endereço do DuoFit e
 * devolve um ID Token. O app entrega esse token ao Supabase
 * (signInWithIdToken), que confere a assinatura e cria a sessão.
 *
 * Nonce: o Google grava no token o hash SHA-256 de um código aleatório e o
 * Supabase recebe o código original. Assim um token copiado de outro lugar
 * não serve para entrar aqui.
 */

const GSI_SCRIPT_URL = 'https://accounts.google.com/gsi/client'

/** Client ID público (Google Cloud → Credenciais). Sem ele, o app usa o login antigo por redirecionamento. */
export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || null

type CredentialResponse = { credential: string }

type GsiButtonOptions = {
  type: 'standard'
  theme: 'outline' | 'filled_blue' | 'filled_black'
  size: 'large' | 'medium' | 'small'
  text: 'continue_with' | 'signin_with' | 'signup_with'
  shape: 'rectangular' | 'pill'
  logo_alignment: 'left' | 'center'
  width: number
  locale: string
}

type GoogleAccountsId = {
  initialize: (config: {
    client_id: string
    callback: (response: CredentialResponse) => void
    nonce: string
    ux_mode: 'popup'
    auto_select: boolean
    use_fedcm_for_button?: boolean
  }) => void
  renderButton: (parent: HTMLElement, options: GsiButtonOptions) => void
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleAccountsId } }
  }
}

let scriptPromise: Promise<GoogleAccountsId> | null = null

/** Baixa o script do Google uma vez só (assíncrono, só na tela de login). */
export function loadGoogleIdentity(): Promise<GoogleAccountsId> {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id)
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = GSI_SCRIPT_URL
    script.async = true
    script.onload = () =>
      window.google?.accounts?.id ? resolve(window.google.accounts.id) : reject(new Error('GIS indisponível'))
    script.onerror = () => {
      // Permite tentar de novo depois (ex.: a rede voltou).
      scriptPromise = null
      script.remove()
      reject(new Error('Não foi possível carregar o login do Google'))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

/** Par de nonce: o original vai para o Supabase; o hash (hex) vai para o Google. */
export async function createNonce(): Promise<{ raw: string; hashed: string }> {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  const raw = btoa(String.fromCharCode(...bytes))
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))
  const hashed = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
  return { raw, hashed }
}
