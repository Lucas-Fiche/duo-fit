import { TriangleAlert } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { MASCOT_IMAGES } from '@/components/brand/mascotImages'
import { PageSection } from '@/components/layout/PageSection'
import { Button, Card, ErrorMessage } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import type { Duel } from '@/lib/challengeView'
import { useWithdrawDuelCancel } from '@/hooks/useChallenges'
import { getErrorMessage } from '@/lib/errors'
import { whenIdle } from '@/lib/idle'
import { preloadImages } from '@/lib/preloadImages'
import { CancelChallengeSheet } from './CancelChallengeSheet'

/**
 * Última seção da tela Regras. Explica as consequências antes de qualquer
 * botão; a confirmação de verdade acontece na folha (digitar o texto).
 */
export function CancelChallengeCard() {
  const { duel } = useChallenge()
  const [open, setOpen] = useState(false)
  // O mascote do modal já fica pronto: ao abrir, ele aparece junto com o resto.
  useEffect(() => whenIdle(() => preloadImages([MASCOT_IMAGES.cancel.src])), [])

  return (
    <PageSection title="Cancelar desafio" icon={<TriangleAlert className="size-5 text-error" aria-hidden />}>
      <Card tone="danger" className="flex flex-col gap-3">
        {duel ? (
          <DuelCancelStatus duel={duel} onOpen={() => setOpen(true)} />
        ) : (
          <>
            <Consequences>O desafio termina na hora para os dois, </Consequences>
            <Button variant="danger-outline" fullWidth onClick={() => setOpen(true)}>
              Cancelar desafio
            </Button>
          </>
        )}
        {open && <CancelChallengeSheet onClose={() => setOpen(false)} />}
      </Card>
    </PageSection>
  )
}

function Consequences({ children }: { children: string }) {
  return (
    <p className="text-body-sm text-on-surface-variant">
      {children}
      <strong className="text-on-surface">sem vencedor nem prêmio</strong>. Não dá para desfazer.
    </p>
  )
}

/** Duelo entre Casais: só cancela com o "sim" dos dois. Mostra em que pé está o pedido. */
function DuelCancelStatus({ duel: { myTeam, rivalTeam }, onOpen }: { duel: Duel; onOpen: () => void }) {
  const { challenge } = useChallenge()
  const withdraw = useWithdrawDuelCancel()

  if (myTeam.cancelRequested) {
    return (
      <>
        <Notice>Seu casal pediu para cancelar. Falta {rivalTeam?.name} concordar.</Notice>
        <ErrorMessage message={withdraw.error ? getErrorMessage(withdraw.error) : null} />
        <Button
          variant="outline"
          fullWidth
          isLoading={withdraw.isPending}
          onClick={() => withdraw.mutate(challenge.id)}
        >
          Desistir do cancelamento
        </Button>
      </>
    )
  }

  const rivalAsked = rivalTeam?.cancelRequested ?? false
  return (
    <>
      {rivalAsked && <Notice>{rivalTeam?.name} pediu para cancelar.</Notice>}
      <Consequences>
        {rivalAsked
          ? 'Se vocês concordarem, o desafio termina na hora, '
          : 'Se o outro casal concordar, o desafio termina '}
      </Consequences>
      <Button variant="danger-outline" fullWidth onClick={onOpen}>
        {rivalAsked ? 'Concordar e cancelar' : 'Pedir cancelamento'}
      </Button>
    </>
  )
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="font-display text-title-md tracking-tight text-on-surface">
      {children}
    </p>
  )
}
