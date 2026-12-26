import { ArrowLeft } from 'lucide-react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { LogoMark } from '@/components/brand/Logo'
import { DuelPrivacyNote } from '@/components/duel/DuelPrivacyNote'
import { Button, ErrorMessage, IconButton, Spinner } from '@/components/ui'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { useInvitePreview, useInviteStatus, useOngoingChallenges } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'
import { isValidInviteCode, normalizeInviteCode } from '@/lib/inviteCode'
import { challengePath } from '@/lib/selectedChallenge'
import type { ChallengeDetails } from '@/types/domain'
import { InviteDetails } from './InviteDetails'
import { INVITE_UNAVAILABLE } from './inviteMessages'
import { InviteUnavailableCard } from './InviteUnavailableCard'
import { JoinPartnerAction, JoinRivalForm } from './JoinActions'
import { PartnerInviteCard } from './PartnerInviteCard'

/** O código é de um convite do desafio em que a pessoa já está? */
function isOwnInvite(challenge: ChallengeDetails, code: string) {
  return challenge.invite_code === code || challenge.teams.some((team) => team.inviteCode === code)
}

/**
 * /convite/:code — mostra de quem é o convite e confirma a entrada.
 * Fica fora do ChallengeGate: quem já está num desafio do mesmo tipo vê por
 * que não pode entrar, em vez de ser levado embora sem explicação.
 */
export function JoinChallengePage() {
  // Rota "/convite/*": pega tudo depois de /convite/, até com "/" no meio
  // (ex.: /convite/AB!C/DEF), para explicar o erro em vez de redirecionar.
  const rawCode = useParams()['*'] ?? ''
  const code = normalizeInviteCode(rawCode)
  const isValidFormat = isValidInviteCode(code)
  const navigate = useNavigate()
  const { data: ongoing = [], isLoading: isLoadingOngoing } = useOngoingChallenges()
  const status = useInviteStatus(code)
  const preview = useInvitePreview(code)

  // Abriu o próprio convite (ou o do desafio em que já está): vai para ele.
  const own = ongoing.find((challenge) => isOwnInvite(challenge, code))
  if (own) return <Navigate to={challengePath(own.id)} replace />

  // Código fora do formato não é consultado (isLoading fica false).
  const isLoading = isLoadingOngoing || status.isLoading || preview.isLoading
  const error = status.error ?? preview.error
  // Aberto no status mas sem prévia: alguém entrou entre as duas consultas
  // (o banco só devolve a prévia de convite aberto).
  const unavailable = !isValidFormat
    ? INVITE_UNAVAILABLE.badFormat
    : status.data && status.data !== 'open'
      ? INVITE_UNAVAILABLE[status.data]
      : status.data === 'open' && preview.isSuccess && preview.data === null
        ? INVITE_UNAVAILABLE.full
        : null
  const invite = status.data === 'open' ? preview.data : null
  // Dá para ter um desafio de cada tipo: só o do mesmo tipo impede de entrar.
  const sameMode = invite && ongoing.find((challenge) => challenge.mode === invite.mode)
  // Só quem vai completar um casal do duelo tem "o seu" casal na prévia.
  const joiningTeam = invite?.teams.find((team) => team.isYours)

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
        <InviteUnavailableCard
          {...unavailable}
          code={rawCode}
          actionLabel={ongoing.length > 0 ? 'Voltar ao meu desafio' : 'Ir para o início'}
          onAction={() => navigate('/')}
        />
      )}

      {!isLoading && invite && (
        <>
          <div className="flex flex-col items-center gap-2 text-center">
            <LogoMark size="lg" />
            <span className="font-display text-label-sm font-extrabold tracking-wide text-secondary uppercase">
              Convite para {CHALLENGE_MODES[invite.mode].label}
            </span>
            <h1 className="font-display text-[28px] leading-[34px] font-black tracking-tight text-balance text-on-surface">
              {invite.challengeName}
            </h1>
          </div>

          {joiningTeam && <PartnerInviteCard team={joiningTeam} />}
          <InviteDetails invite={invite} />
          {invite.mode === 'teams' && <DuelPrivacyNote />}

          {sameMode ? (
            // O banco recusaria: explica antes.
            <div className="flex flex-col gap-3">
              <ErrorMessage
                message={`Você já participa de um ${CHALLENGE_MODES[sameMode.mode].label} em andamento. Termine ou cancele o atual para entrar neste.`}
              />
              <Button variant="tonal" fullWidth onClick={() => navigate(challengePath(sameMode.id))}>
                Voltar ao meu desafio
              </Button>
            </div>
          ) : invite.inviteKind === 'rival' ? (
            <JoinRivalForm code={code} invite={invite} />
          ) : (
            <JoinPartnerAction code={code} />
          )}
        </>
      )}
    </main>
  )
}
