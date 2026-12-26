import { useState } from 'react'
import { useNavigate } from 'react-router'
import { TeamFields } from '@/components/duel/TeamFields'
import { Button, Card, ErrorMessage } from '@/components/ui'
import { PageSection } from '@/components/layout/PageSection'
import { useJoinAsRivalTeam, useJoinChallenge } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'
import { newTeamDraft, teamNameError } from '@/lib/teamDraft'
import type { InvitePreview } from '@/services/invites.service'

/** Completa um casal: só confirmar. (Recarregado o desafio, o ChallengeGate leva à tela certa.) */
export function JoinPartnerAction({ code }: { code: string }) {
  const navigate = useNavigate()
  const join = useJoinChallenge()

  return (
    <div className="flex flex-col gap-3">
      <ErrorMessage message={join.error ? getErrorMessage(join.error) : null} />
      <Button
        variant="secondary"
        fullWidth
        isLoading={join.isPending}
        onClick={() => join.mutate(code, { onSuccess: () => navigate('/', { replace: true }) })}
      >
        Entrar no desafio
      </Button>
    </div>
  )
}

/** Entra como casal adversário: antes, escolhe nome, cor e mascotes (os do outro casal ficam "em uso"). */
export function JoinRivalForm({ code, invite }: { code: string; invite: InvitePreview }) {
  const navigate = useNavigate()
  const join = useJoinAsRivalTeam()
  const taken = invite.teams[0]
  const [team, setTeam] = useState(() => newTeamDraft(taken))
  const [attempted, setAttempted] = useState(false)
  const nameError = attempted ? teamNameError(team.name) : undefined

  function handleJoin() {
    setAttempted(true)
    if (teamNameError(team.name)) {
      document.getElementById('team-name')?.focus()
      return
    }
    join.mutate({ code, team }, { onSuccess: () => navigate('/', { replace: true }) })
  }

  return (
    <PageSection title="Monte o seu casal">
      <Card className="flex flex-col gap-4">
        <TeamFields
          value={team}
          onChange={(patch) => setTeam((current) => ({ ...current, ...patch }))}
          nameError={nameError}
          taken={taken}
        />
      </Card>
      <ErrorMessage message={join.error ? getErrorMessage(join.error) : null} />
      <Button variant="secondary" fullWidth isLoading={join.isPending} onClick={handleJoin}>
        Aceitar o duelo
      </Button>
      <p className="px-1 text-center text-body-sm text-on-surface-variant">
        Depois você recebe o código para convidar o seu par.
      </p>
    </PageSection>
  )
}
