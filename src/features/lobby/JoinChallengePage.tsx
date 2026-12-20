import {
  ArrowLeft,
  CalendarDays,
  Gift,
  Hourglass,
  Target,
  TicketX,
  Trophy,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { LogoMark } from '@/components/brand/Logo'
import { Button, Card, ErrorMessage, IconButton, Spinner } from '@/components/ui'
import { useCurrentChallenge, useInvitePreview, useInviteStatus, useJoinChallenge } from '@/hooks/useChallenges'
import { formatNumber } from '@/constants/activities'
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
  // Aberto no status mas sem prévia: o parceiro entrou entre as duas consultas
  // (o banco só devolve a prévia de convite aberto).
  const unavailable = !isValidFormat
    ? INVITE_UNAVAILABLE.badFormat
    : status.data && status.data !== 'open'
      ? INVITE_UNAVAILABLE[status.data]
      : status.data === 'open' && preview.isSuccess && preview.data === null
        ? INVITE_UNAVAILABLE.full
        : null
  const details = status.data === 'open' ? preview.data : null

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-4 pt-6 pb-10">
      <IconButton label="Voltar" className="self-start" onClick={() => navigate('/')}>
        <ArrowLeft className="size-5" />
      </IconButton>

      {isLoading && (
        <div className="flex justify-center py-16">
          <Spinner size="lg" className="text-primary" />
        </div>
      )}

      {!isLoading && error && <ErrorMessage message={getErrorMessage(error)} />}

      {!isLoading && unavailable && (
        <Card className="flex flex-col items-center gap-3 px-6 py-8 text-center">
          <span className="mb-1 flex size-14 items-center justify-center rounded-full bg-surface-container-low text-on-surface-variant">
            <TicketX className="size-7" aria-hidden />
          </span>
          <h1 className="font-display text-headline-md tracking-tight">{unavailable.title}</h1>
          <p className="text-body-sm text-on-surface-variant">{unavailable.body}</p>
          <p className="rounded-md border-2 border-dashed border-stroke px-3 py-1 font-mono text-label-sm break-all text-on-surface-variant">{`Código: ${rawCode || '(vazio)'}`}</p>
          <Button variant="tonal" fullWidth className="mt-2" onClick={() => navigate('/')}>
            {current.data ? 'Voltar ao meu desafio' : 'Ir para o início'}
          </Button>
        </Card>
      )}

      {!isLoading && details && (
        <>
          <div className="flex flex-col items-center gap-2 text-center">
            <LogoMark size="lg" />
            <span className="font-display text-label-sm font-extrabold tracking-wide text-secondary uppercase">
              Convite para o desafio
            </span>
            <h1 className="font-display text-[28px] leading-[34px] font-black tracking-tight text-balance text-on-surface">
              {details.challengeName}
            </h1>
          </div>

          <Card>
            <dl className="flex flex-col divide-y-2 divide-stroke">
              <DetailRow icon={UserRound} label="Criado por" value={details.creatorName} />
              <DetailRow icon={CalendarDays} label="Começa em" value={formatDateBR(details.startDate)} />
              <DetailRow icon={Hourglass} label="Duração" value={`${details.durationDays} dias de desafio`} />
              {/* Os 3 abaixo dependem da migration 20261228; sem ela, não aparecem. */}
              {details.coopGoalPts !== null && (
                <DetailRow icon={Target} label="Meta cooperativa" value={`${formatNumber(details.coopGoalPts)} pts`} />
              )}
              {details.x1Reward && (
                <DetailRow
                  icon={Trophy}
                  label="Prêmio do Vencedor"
                  value={`${details.x1Reward.emoji} ${details.x1Reward.title}`}
                />
              )}
              {details.coopReward && (
                <DetailRow
                  icon={Gift}
                  label="Prêmio da meta"
                  value={`${details.coopReward.emoji} ${details.coopReward.title}`}
                />
              )}
            </dl>
          </Card>

          {current.data ? (
            // Já está em outro desafio: o banco recusaria, então explica antes.
            <div className="flex flex-col gap-3">
              <ErrorMessage message="Você já participa de um desafio em andamento. Termine ou cancele o atual para entrar neste." />
              <Button variant="tonal" fullWidth onClick={() => navigate('/')}>
                Voltar ao meu desafio
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <ErrorMessage message={join.error ? getErrorMessage(join.error) : null} />
              <Button variant="secondary" fullWidth isLoading={join.isPending} onClick={handleJoin}>
                Entrar no desafio
              </Button>
            </div>
          )}
        </>
      )}
    </main>
  )
}

/** Linha dos detalhes do convite: ícone turquesa, rótulo pequeno e valor. */
function DetailRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-soft text-secondary">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-col">
        <dt className="font-display text-label-sm font-extrabold tracking-wide text-on-surface-variant uppercase">
          {label}
        </dt>
        <dd className="font-display text-title-md tracking-tight break-words text-on-surface">{value}</dd>
      </div>
    </div>
  )
}
