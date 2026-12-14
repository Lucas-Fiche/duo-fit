import { ArrowLeft, CalendarDays, Hourglass, TicketX, UserRound } from 'lucide-react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { LogoMark } from '@/components/brand/Logo'
import { Button, Card, ErrorMessage, Spinner } from '@/components/ui'
import { useCurrentChallenge, useInvitePreview, useInviteStatus, useJoinChallenge } from '@/hooks/useChallenges'
import { formatDateBR } from '@/lib/dates'
import { getErrorMessage } from '@/lib/errors'
import { isValidInviteCode, normalizeInviteCode } from '@/services/challenges.service'
import { INVITE_UNAVAILABLE } from './inviteMessages'

/**
 * /convite/:code — mostra de quem é o convite e confirma a entrada.
 * Fica fora do ChallengeGate: quem já está num desafio também vê por que
 * não pode entrar, em vez de ser levado embora sem explicação.
 */
export function JoinChallengePage() {
  // Rota "/convite/*": pega tudo depois de /convite/, até com "/" no meio
  // (ex.: /convite/AB!C/DEF), para explicar o erro em vez de redirecionar.
  const rawCode = useParams()['*'] ?? ''
  const code = normalizeInviteCode(rawCode)
  const isValidFormat = isValidInviteCode(code)
  const navigate = useNavigate()
  const current = useCurrentChallenge()
  const status = useInviteStatus(code)
  const preview = useInvitePreview(code)
  const join = useJoinChallenge()

  function handleJoin() {
    join.mutate(code, {
      // Recarregado o desafio atual, o ChallengeGate leva para a Home.
      onSuccess: () => navigate('/', { replace: true }),
    })
  }

  // Abriu o próprio convite (ou o do desafio em que já está): vai para ele.
  if (current.data && current.data.invite_code === code) return <Navigate to="/" replace />

  // Código fora do formato não é consultado (isLoading fica false).
  const isLoading = current.isLoading || status.isLoading || preview.isLoading
  const error = status.error ?? preview.error
  const unavailable = !isValidFormat
    ? INVITE_UNAVAILABLE.badFormat
    : status.data && status.data !== 'open'
      ? INVITE_UNAVAILABLE[status.data]
      : null
  const details = status.data === 'open' ? preview.data : null

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-4 pt-6 pb-10">
      <Link to="/" className="inline-flex items-center gap-1 text-label-lg text-on-surface-variant">
        <ArrowLeft className="size-4" aria-hidden /> Voltar
      </Link>

      {isLoading && (
        <div className="flex justify-center py-16">
          <Spinner className="size-8 text-primary" />
        </div>
      )}

      {!isLoading && error && <ErrorMessage message={getErrorMessage(error)} />}

      {!isLoading && unavailable && (
        <Card className="flex flex-col items-center gap-3 py-8 text-center">
          <TicketX className="size-10 text-on-surface-variant" aria-hidden />
          <h1 className="font-display text-title-md">{unavailable.title}</h1>
          <p className="text-body-sm text-on-surface-variant">{unavailable.body}</p>
          <p className="font-mono text-label-sm text-on-surface-variant">{`Código: ${rawCode || '(vazio)'}`}</p>
          <Button variant="tonal" onClick={() => navigate('/')}>
            {current.data ? 'Voltar ao meu desafio' : 'Ir para o início'}
          </Button>
        </Card>
      )}

      {!isLoading && details && (
        <Card className="flex flex-col items-center gap-4 p-6 text-center">
          <LogoMark className="size-16" />
          <div className="flex flex-col gap-1">
            <span className="text-label-sm text-on-surface-variant">Convite para o desafio</span>
            <h1 className="text-headline-lg">{details.challengeName}</h1>
          </div>

          <ul className="flex w-full flex-col gap-2 rounded-md bg-surface-container-low p-3 text-left text-body-md">
            <li className="flex items-center gap-2">
              <UserRound className="size-4 text-teal-accent" aria-hidden />
              <span>
                Criado por <strong>{details.creatorName}</strong>
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CalendarDays className="size-4 text-teal-accent" aria-hidden />
              {`Começa em ${formatDateBR(details.startDate)}`}
            </li>
            <li className="flex items-center gap-2">
              <Hourglass className="size-4 text-teal-accent" aria-hidden />
              {`${details.durationDays} dias de desafio`}
            </li>
          </ul>

          {current.data ? (
            // Já está em outro desafio: o banco recusaria, então explica antes.
            <>
              <ErrorMessage message="Você já participa de um desafio em andamento. Termine ou cancele o atual para entrar neste." />
              <Button variant="tonal" fullWidth onClick={() => navigate('/')}>
                Voltar ao meu desafio
              </Button>
            </>
          ) : (
            <>
              <ErrorMessage message={join.error ? getErrorMessage(join.error) : null} />
              <Button variant="secondary" fullWidth isLoading={join.isPending} onClick={handleJoin}>
                Entrar no desafio
              </Button>
            </>
          )}
        </Card>
      )}
    </main>
  )
}
