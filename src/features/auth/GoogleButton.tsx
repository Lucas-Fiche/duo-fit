import { useEffect, useRef, useState } from 'react'
import { buttonClasses, Skeleton, Spinner } from '@/components/ui'
import { getErrorMessage } from '@/lib/errors'
import { createNonce, GOOGLE_CLIENT_ID, loadGoogleIdentity } from '@/lib/googleIdentity'
import { signInWithGoogle, signInWithGoogleIdToken } from '@/services/auth.service'

/** Logo oficial "G" do Google (exigido pelas diretrizes do botão de login). */
function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  )
}

type GoogleButtonProps = {
  /** Para onde voltar no login antigo por redirecionamento (no novo, o PublicOnly já leva de volta). */
  redirectPath: string
  onError: (message: string) => void
}

/**
 * "Continuar com o Google". Com VITE_GOOGLE_CLIENT_ID, usa o botão oficial do
 * Google (popup com o endereço do DuoFit). Sem ele, ou se o script do Google
 * não carregar, cai no login antigo por redirecionamento.
 */
export function GoogleButton(props: GoogleButtonProps) {
  const [failed, setFailed] = useState(false)
  if (!GOOGLE_CLIENT_ID || failed) return <RedirectGoogleButton {...props} />
  return (
    <GoogleIdentityButton clientId={GOOGLE_CLIENT_ID} onError={props.onError} onUnavailable={() => setFailed(true)} />
  )
}

// Limites de largura do botão oficial do Google (em px).
const GSI_MIN_WIDTH = 200
const GSI_MAX_WIDTH = 400

/** Botão oficial do Google: devolve o ID Token, que vai direto para o Supabase. */
function GoogleIdentityButton({
  clientId,
  onError,
  onUnavailable,
}: {
  clientId: string
  onError: (message: string) => void
  onUnavailable: () => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isReady, setIsReady] = useState(false)
  const [isSigningIn, setIsSigningIn] = useState(false)
  // Callbacks mais recentes, sem recriar o botão do Google a cada render.
  const callbacks = useRef({ onError, onUnavailable })
  useEffect(() => {
    callbacks.current = { onError, onUnavailable }
  })

  useEffect(() => {
    let cancelled = false
    async function setup() {
      try {
        const [nonce, gis] = await Promise.all([createNonce(), loadGoogleIdentity()])
        const container = containerRef.current
        if (cancelled || !container) return
        gis.initialize({
          client_id: clientId,
          nonce: nonce.hashed,
          ux_mode: 'popup',
          auto_select: false,
          callback: async ({ credential }) => {
            setIsSigningIn(true)
            try {
              // Deu certo: o AuthContext recebe a sessão e o PublicOnly leva para o app.
              await signInWithGoogleIdToken(credential, nonce.raw)
            } catch (error) {
              callbacks.current.onError(getErrorMessage(error))
              setIsSigningIn(false)
            }
          },
        })
        const width = Math.min(GSI_MAX_WIDTH, Math.max(GSI_MIN_WIDTH, Math.floor(container.clientWidth)))
        gis.renderButton(container, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          logo_alignment: 'center',
          width,
          locale: 'pt-BR',
        })
        setIsReady(true)
      } catch {
        // Script bloqueado ou sem rede: usa o login por redirecionamento.
        if (!cancelled) callbacks.current.onUnavailable()
      }
    }
    void setup()
    return () => {
      cancelled = true
    }
  }, [clientId])

  return (
    <div className="relative flex min-h-11 w-full items-center justify-center">
      {/* O Google desenha o botão dentro desta caixa (iframe com o logo e o texto oficiais). */}
      <div ref={containerRef} className="flex w-full justify-center" />
      {!isReady && <Skeleton className="absolute inset-0 rounded-full" />}
      {isSigningIn && (
        <div
          role="status"
          className="absolute inset-0 flex items-center justify-center gap-2 rounded-full bg-surface-container-lowest/90 font-display text-label-lg font-extrabold text-on-surface"
        >
          <Spinner className="size-4" /> Entrando com o Google…
        </div>
      )}
    </div>
  )
}

/** Login antigo: redireciona para o Google pelo Supabase e volta para `redirectPath`. */
function RedirectGoogleButton({ redirectPath, onError }: GoogleButtonProps) {
  const [isLoading, setIsLoading] = useState(false)

  async function handleClick() {
    setIsLoading(true)
    try {
      // Redireciona a página para o Google; ao voltar, o AuthContext pega a sessão.
      await signInWithGoogle(redirectPath)
    } catch (error) {
      onError(getErrorMessage(error))
      setIsLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isLoading}
      className={buttonClasses({ variant: 'tonal', fullWidth: true })}
    >
      {isLoading ? <Spinner className="size-4" /> : <GoogleIcon />}
      Continuar com Google
    </button>
  )
}
