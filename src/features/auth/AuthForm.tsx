import { MailCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, ErrorMessage, TextField } from '@/components/ui'
import { getErrorMessage } from '@/lib/errors'
import { MIN_PASSWORD_LENGTH, signInWithEmail, signUpWithEmail } from '@/services/auth.service'
import { ForgotPasswordForm } from './ForgotPasswordForm'

export type AuthMode = 'signin' | 'signup'

type AuthFormProps = {
  mode: AuthMode
  /** Erro vindo de fora (ex.: botão do Google). */
  externalError: string | null
}

/** Formulário de e-mail/senha que serve tanto para entrar quanto para criar conta. */
export function AuthForm({ mode, externalError }: AuthFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmationSentTo, setConfirmationSentTo] = useState<string | null>(null)
  const [forgotPassword, setForgotPassword] = useState(false)

  const isSignUp = mode === 'signup'

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    // Mensagem nossa em PT-BR (a validação nativa do navegador pode vir em inglês).
    if (isSignUp && password.length < MIN_PASSWORD_LENGTH) {
      setError(`A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`)
      return
    }
    setError(null)
    setIsSubmitting(true)
    try {
      if (isSignUp) {
        const { needsConfirmation } = await signUpWithEmail(name.trim(), email.trim(), password)
        if (needsConfirmation) setConfirmationSentTo(email.trim())
        // Sem confirmação obrigatória, a sessão já existe e o guard redireciona.
      } else {
        await signInWithEmail(email.trim(), password)
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (forgotPassword) {
    return <ForgotPasswordForm initialEmail={email} onBack={() => setForgotPassword(false)} />
  }

  if (confirmationSentTo) {
    return (
      <div className="flex flex-col items-center gap-2 py-4 text-center">
        <span className="mb-1 flex size-14 items-center justify-center rounded-full bg-success-container text-success">
          <MailCheck className="size-7" aria-hidden />
        </span>
        <p className="font-display text-headline-md tracking-tight">Confira seu e-mail</p>
        <p className="text-body-md text-on-surface-variant">
          Enviamos um link de confirmação para <strong className="text-on-surface">{confirmationSentTo}</strong>. Depois é
          só voltar aqui e entrar.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {isSignUp && (
        <TextField
          label="Seu nome"
          placeholder="Como seu parceiro vai te ver"
          autoComplete="given-name"
          required
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      )}
      <TextField
        label="E-mail"
        type="email"
        placeholder="voce@email.com"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <TextField
        label="Senha"
        type="password"
        placeholder={isSignUp ? `Mínimo de ${MIN_PASSWORD_LENGTH} caracteres` : 'Sua senha'}
        autoComplete={isSignUp ? 'new-password' : 'current-password'}
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        hint={isSignUp ? `Use pelo menos ${MIN_PASSWORD_LENGTH} caracteres.` : undefined}
      />
      {!isSignUp && (
        <button
          type="button"
          onClick={() => setForgotPassword(true)}
          className="-mt-2 self-end font-display text-label-lg font-extrabold text-primary hover:underline"
        >
          Esqueci minha senha
        </button>
      )}

      <ErrorMessage message={error ?? externalError} />

      <Button type="submit" fullWidth isLoading={isSubmitting}>
        {isSignUp ? 'Criar conta' : 'Entrar'}
      </Button>
    </form>
  )
}
