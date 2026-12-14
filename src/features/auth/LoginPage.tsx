import { useState } from 'react'
import { useLocation } from 'react-router'
import { Logo } from '@/components/brand/Logo'
import { Card, SegmentedControl } from '@/components/ui'
import { INVITE_UNAVAILABLE } from '@/features/lobby/inviteMessages'
import { useInviteStatus } from '@/hooks/useChallenges'
import { isValidInviteCode } from '@/services/challenges.service'
import { AuthForm, type AuthMode } from './AuthForm'
import { GoogleButton } from './GoogleButton'

/** O caminho guardado vem codificado (ex.: "%21" no lugar de "!"). */
function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function LoginPage() {
  const location = useLocation()
  // Se veio de um link de convite, volta para ele depois do login.
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const cameFromInvite = from.startsWith('/convite/')
  // Antes de dizer "você recebeu um convite", confere se ele ainda vale.
  const inviteCode = cameFromInvite ? safeDecode(from.slice('/convite/'.length)) : ''
  const inviteStatus = useInviteStatus(inviteCode)
  const unavailable = !cameFromInvite
    ? null
    : !isValidInviteCode(inviteCode)
      ? INVITE_UNAVAILABLE.badFormat
      : inviteStatus.data && inviteStatus.data !== 'open'
        ? INVITE_UNAVAILABLE[inviteStatus.data]
        : null

  const [mode, setMode] = useState<AuthMode>(cameFromInvite ? 'signup' : 'signin')
  const [googleError, setGoogleError] = useState<string | null>(null)

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <Logo />
        {unavailable ? (
          <div role="status" className="flex flex-col gap-1 rounded-md bg-surface-container-low px-4 py-3">
            <p className="font-display text-title-md text-on-surface">{unavailable.title}</p>
            <p className="text-body-sm text-on-surface-variant">{unavailable.body}</p>
          </div>
        ) : (
          <p className="text-body-md text-on-surface-variant">
            {cameFromInvite && !inviteStatus.isLoading
              ? 'Você recebeu um convite! Entre ou crie sua conta para aceitar.'
              : 'Desafio fitness a dois: placar competitivo, meta do casal e muito treino.'}
          </p>
        )}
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
