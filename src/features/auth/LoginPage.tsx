import { Ticket, TicketX, type LucideIcon } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { useLocation } from 'react-router'
import { Logo } from '@/components/brand/Logo'
import { Mascot } from '@/components/brand/Mascot'
import { Card, cardClasses, SegmentedControl } from '@/components/ui'
import { INVITE_UNAVAILABLE } from '@/features/lobby/inviteMessages'
import { useInviteStatus } from '@/hooks/useChallenges'
import { cn } from '@/lib/cn'
import { isValidInviteCode } from '@/lib/inviteCode'
import { AuthForm, type AuthMode } from './AuthForm'
import { GoogleButton } from './GoogleButton'
import { inviteCodeFromPath, postLoginPath } from './inviteRedirect'

// Contas de teste: arquivo à parte, que só existe no build de dev (travas em vite.config.ts).
const DevQuickLogin = __DEV_LOGIN__ ? lazy(() => import('./devLogin/DevQuickLogin')) : null

export function LoginPage() {
  const location = useLocation()
  // Se veio de um link de convite, volta para ele depois do login.
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const inviteCode = inviteCodeFromPath(from)
  const cameFromInvite = inviteCode !== null
  // Antes de dizer "você recebeu um convite", confere se ele ainda vale.
  const inviteStatus = useInviteStatus(inviteCode ?? '')
  const unavailable = !cameFromInvite
    ? null
    : !isValidInviteCode(inviteCode ?? '')
      ? INVITE_UNAVAILABLE.badFormat
      : inviteStatus.data && inviteStatus.data !== 'open'
        ? INVITE_UNAVAILABLE[inviteStatus.data]
        : null

  // "Entrar" é sempre a aba inicial: quem abre um convite pode já ter conta
  // (e com convite inválido nem há o que aceitar). "Criar conta" fica ao lado.
  const [mode, setMode] = useState<AuthMode>('signin')
  const [googleError, setGoogleError] = useState<string | null>(null)

  // Convite ainda carregando: não afirma nada até saber se ele vale.
  const showInviteBanner = cameFromInvite && !unavailable && !inviteStatus.isLoading

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-4 py-10">
      <div className="flex flex-col items-center gap-2 text-center">
        {/* A marca é o <h1> da tela (sem mudar o visual): o leitor de tela anuncia "DuoFit". */}
        <Logo as="h1" />
        {!cameFromInvite && (
          <p className="max-w-72 text-body-md text-on-surface-variant">
            Desafio fitness a dois: placar competitivo, meta do casal e muito treino.
          </p>
        )}
      </div>

      {unavailable && <InviteBanner role="status" icon={TicketX} title={unavailable.title} body={unavailable.body} />}
      {showInviteBanner && (
        <InviteBanner
          tone="teal"
          icon={Ticket}
          title="Você recebeu um convite!"
          body="Entre ou crie sua conta para aceitar."
        />
      )}

      {/* A dupla "espia" por cima do card: os pés ficam escondidos atrás dele (estilo Duolingo). */}
      <div className="flex flex-col">
        <Mascot pose="training" className="-mb-8 w-44 self-center" />
        <Card className="relative flex flex-col gap-5">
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

          <div className="flex items-center gap-3 font-display text-label-sm font-extrabold tracking-wide text-on-surface-variant uppercase">
            <span className="h-0.5 flex-1 rounded-full bg-stroke" />
            ou
            <span className="h-0.5 flex-1 rounded-full bg-stroke" />
          </div>

          <GoogleButton redirectPath={postLoginPath(from, inviteStatus.data)} onError={setGoogleError} />

          {DevQuickLogin && mode === 'signin' && (
            <Suspense fallback={null}>
              <DevQuickLogin />
            </Suspense>
          )}
        </Card>
      </div>
    </main>
  )
}

/** Aviso sobre o convite que trouxe a pessoa até aqui (válido ou não). */
function InviteBanner({
  icon: Icon,
  title,
  body,
  tone = 'default',
  role,
}: {
  icon: LucideIcon
  title: string
  body: string
  tone?: 'default' | 'teal'
  role?: 'status'
}) {
  const isTeal = tone === 'teal'
  return (
    <div role={role} className={cardClasses({ tone, className: 'flex items-center gap-3 p-4' })}>
      <span
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-full',
          isTeal ? 'bg-teal-accent text-white' : 'bg-surface-container-low text-on-surface-variant',
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="flex flex-col gap-0.5">
        <p className="font-display text-title-md tracking-tight text-on-surface">{title}</p>
        <p className="text-body-sm text-on-surface-variant">{body}</p>
      </div>
    </div>
  )
}
