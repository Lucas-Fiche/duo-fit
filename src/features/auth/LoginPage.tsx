import { useState } from 'react'
import { useLocation } from 'react-router'
import { Logo } from '@/components/brand/Logo'
import { Card, SegmentedControl } from '@/components/ui'
import { AuthForm, type AuthMode } from './AuthForm'
import { GoogleButton } from './GoogleButton'

export function LoginPage() {
  const location = useLocation()
  // Se veio de um link de convite, volta para ele depois do login.
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const cameFromInvite = from.startsWith('/convite/')

  const [mode, setMode] = useState<AuthMode>(cameFromInvite ? 'signup' : 'signin')
  const [googleError, setGoogleError] = useState<string | null>(null)

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <Logo />
        <p className="text-body-md text-on-surface-variant">
          {cameFromInvite
            ? 'Você recebeu um convite! Entre ou crie sua conta para aceitar.'
            : 'Desafio fitness a dois: placar competitivo, meta do casal e muito treino.'}
        </p>
      </div>

      <Card className="flex flex-col gap-5 p-5">
        <SegmentedControl
          ariaLabel="Entrar ou criar conta"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'signin', label: 'Entrar' },
            { value: 'signup', label: 'Criar conta' },
          ]}
        />

        {/* key força remontar o form ao trocar de aba (limpa erros e campos) */}
        <AuthForm key={mode} mode={mode} externalError={googleError} />

        <div className="flex items-center gap-3 text-label-sm text-on-surface-variant">
          <span className="h-px flex-1 bg-outline-variant" />
          ou
          <span className="h-px flex-1 bg-outline-variant" />
        </div>

        <GoogleButton redirectPath={from} onError={setGoogleError} />
      </Card>
    </main>
  )
}
