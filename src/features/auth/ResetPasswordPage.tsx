import { CircleCheck, KeyRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { SplashScreen } from '@/components/brand/SplashScreen'
import { Logo } from '@/components/brand/Logo'
import { Button, buttonClasses, Card, ErrorMessage, TextField } from '@/components/ui'
import { useAuth } from '@/contexts/AuthContext'
import { getErrorMessage } from '@/lib/errors'
import { useFieldValidation } from '@/hooks/useFieldValidation'
import { confirmationError, newPasswordError, PASSWORD_HINT } from '@/lib/formValidation'
import { updatePassword } from '@/services/auth.service'

/**
 * O Supabase devolve o erro na URL quando o link expirou ou já foi usado.
 * Lido uma vez, quando o app carrega: logo depois o supabase-js processa a
 * URL e apaga esse trecho.
 */
const LINK_ERROR_ON_LOAD = /(^|[?&#])error(_code)?=/.test(`${window.location.search}${window.location.hash}`)

/**
 * /redefinir-senha — destino do link de "Esqueci minha senha". O link abre
 * o app com uma sessão de recuperação; aqui a pessoa grava a senha nova.
 *
 * Estar logado não basta: sem ter vindo do link, a troca é no Editar perfil,
 * que pede a senha atual.
 */
export function ResetPasswordPage() {
  const { session, isLoading, isPasswordRecovery } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const validation = useFieldValidation(
    () => ({ password: newPasswordError(password), confirmation: confirmationError(password, confirmation) }),
    { password: 'reset-password', confirmation: 'reset-confirmation' },
  )

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!validation.check()) return
    setError(null)
    setIsSubmitting(true)
    try {
      await updatePassword(password)
      setDone(true)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) return <SplashScreen />

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <Logo size="lg" className="self-center" />

      <Card className="flex flex-col gap-4">
        {done ? (
          <div className="flex flex-col items-center gap-2 py-2 text-center">
            <span className="mb-1 flex size-14 items-center justify-center rounded-full bg-success-container text-success">
              <CircleCheck className="size-7" aria-hidden />
            </span>
            <h1 className="font-display text-headline-md tracking-tight">Senha alterada!</h1>
            <p className="text-body-sm text-on-surface-variant">Use a senha nova da próxima vez que entrar.</p>
            <Button fullWidth className="mt-2" onClick={() => navigate('/', { replace: true })}>
              Continuar
            </Button>
          </div>
        ) : !session || !(isPasswordRecovery || isSubmitting) ? (
          <div className="flex flex-col items-center gap-2 py-2 text-center">
            <span className="mb-1 flex size-14 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant">
              <KeyRound className="size-7" aria-hidden />
            </span>
            <h1 className="font-display text-headline-md tracking-tight">
              {LINK_ERROR_ON_LOAD ? 'Este link expirou ou já foi usado' : 'Link de redefinição inválido'}
            </h1>
            <p className="text-body-sm text-on-surface-variant">
              {session
                ? 'Com a conta aberta, troque a senha em Perfil → Editar perfil. Esqueceu a atual? Saia da conta e toque em “Esqueci minha senha”.'
                : 'Peça um novo link em “Esqueci minha senha” e abra-o neste mesmo aparelho.'}
            </p>
            <Link
              to={session ? '/' : '/login'}
              className={buttonClasses({ variant: 'outline', fullWidth: true, className: 'mt-2' })}
            >
              {session ? 'Voltar para o app' : 'Ir para o login'}
            </Link>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h1 className="font-display text-headline-md tracking-tight">Crie uma senha nova</h1>
              <p className="text-body-sm text-on-surface-variant">Para a conta {session.user.email}.</p>
            </div>
            <TextField
              id="reset-password"
              label="Nova senha"
              type="password"
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              hint={PASSWORD_HINT}
              error={validation.errors.password}
            />
            <TextField
              id="reset-confirmation"
              label="Confirme a nova senha"
              type="password"
              autoComplete="new-password"
              required
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              error={validation.errors.confirmation}
            />
            <ErrorMessage message={error} />
            <Button type="submit" fullWidth isLoading={isSubmitting}>
              Salvar nova senha
            </Button>
          </form>
        )}
      </Card>
    </main>
  )
}
