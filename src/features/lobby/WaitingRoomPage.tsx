import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { Mascot } from '@/components/brand/Mascot'
import { ChallengeSwitcher } from '@/components/challenge/ChallengeSwitcher'
import { FlashMessage } from '@/components/layout/FlashMessage'
import { PageHeader } from '@/components/layout/PageHeader'
import { PageSection } from '@/components/layout/PageSection'
import { RewardArt } from '@/components/reward/RewardArt'
import { Button, Card, cardClasses } from '@/components/ui'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { formatNumber } from '@/constants/activities'
import { rewardOf } from '@/constants/rewards'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useOngoingChallenges } from '@/hooks/useChallenges'
import { cn } from '@/lib/cn'
import { formatDateBR } from '@/lib/dates'
import { signOut } from '@/services/auth.service'
import { DuelSeatsCard } from './DuelSeatsCard'
import { ExitWaitingSheet } from './ExitWaitingSheet'
import { WaitingInvites } from './WaitingInvites'

/**
 * Sala de espera: convites e quem já entrou. Quando a última pessoa entra, o
 * desafio fica ativo e o ChallengeGate abre a Home sozinho.
 */
export function WaitingRoomPage() {
  const { challenge, me, duel } = useChallenge()
  const [exiting, setExiting] = useState(false)

  // O ChallengeGate já escuta as entradas ao vivo; a consulta a cada 15s é o plano B.
  useOngoingChallenges({ refetchInterval: 15_000 })

  const isCreator = challenge.created_by === me.user_id
  const winnerReward = rewardOf(challenge.rewards, 'x1')
  const coopReward = rewardOf(challenge.rewards, 'coop')

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-10">
      <PageHeader
        eyebrow="Sala de espera"
        title={challenge.name}
        subtitle={<ChallengeSwitcher />}
        action={
          // Discreto: o desafio continua aguardando mesmo depois de sair.
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-1 font-display text-label-lg font-extrabold text-on-surface-variant hover:text-primary"
          >
            <LogOut className="size-4" aria-hidden />
            Sair da conta
          </button>
        }
      />

      <main className="flex flex-col gap-7 px-4 pt-1">
        {/* Aviso de redirecionamento (ex.: tentou criar outro desafio). */}
        <FlashMessage />

        {duel ? (
          <DuelSeatsCard duel={duel} />
        ) : (
          // A capivara esperando no banco, logo acima do código.
          <Card className="flex flex-col items-center gap-3 pt-5 pb-6 text-center">
            <Mascot pose="waiting" className="w-40" />
            <div className="flex flex-col gap-1">
              <p className="flex items-center justify-center gap-2 font-display text-headline-md tracking-tight text-on-surface">
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal-accent opacity-75" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-teal-accent" />
                </span>
                Aguardando seu parceiro…
              </p>
              <p className="text-body-md text-on-surface-variant">
                Tudo pronto! Só falta seu parceiro entrar com o código abaixo para começarmos…
              </p>
            </div>
          </Card>
        )}

        <WaitingInvites />

        {/* Resumo */}
        <PageSection title="Resumo do desafio">
          <dl className="grid grid-cols-2 gap-3">
            <SummaryTile label="Início" value={formatDateBR(challenge.start_date)} />
            <SummaryTile label="Duração" value={`${challenge.duration_days} dias`} />
            <SummaryTile
              tone="coral"
              label={CHALLENGE_MODES[challenge.mode].winnerPrize}
              value={winnerReward?.title ?? '—'}
              reward={winnerReward}
              wide={duel !== null}
            />
            {challenge.coop_goal_pts !== null && (
              <SummaryTile
                tone="cooperative"
                label={`Meta ${formatNumber(challenge.coop_goal_pts)} pts`}
                value={coopReward?.title ?? '—'}
                reward={coopReward}
              />
            )}
          </dl>
          {duel && (
            <p className="px-1 text-body-sm text-on-surface-variant">
              Se alguém entrar depois da data de início, o desafio começa nesse dia, com a duração completa.
            </p>
          )}
        </PageSection>

        <Button variant="ghost" onClick={() => setExiting(true)}>
          {isCreator ? 'Cancelar desafio' : 'Sair do desafio'}
        </Button>
      </main>

      {exiting && <ExitWaitingSheet onClose={() => setExiting(false)} />}
    </div>
  )
}

const TILE_LABEL = { default: 'text-on-surface-variant', coral: 'text-primary', cooperative: 'text-tertiary' }

/** Quadro do resumo: rótulo pequeno colorido e valor em destaque. */
function SummaryTile({
  label,
  value,
  reward,
  tone = 'default',
  wide = false,
}: {
  label: string
  value: string
  /** Quadro de prêmio: a imagem entra junto do nome. */
  reward?: { emoji: string }
  tone?: 'default' | 'coral' | 'cooperative'
  /** Ocupa a linha inteira. */
  wide?: boolean
}) {
  return (
    <div className={cardClasses({ tone, className: cn('flex flex-col gap-1 p-3.5', wide && 'col-span-2') })}>
      <dt className={cn('font-display text-label-sm font-extrabold tracking-wide uppercase', TILE_LABEL[tone])}>
        {label}
      </dt>
      <dd
        className={cn(
          'font-display text-title-md tracking-tight break-words text-on-surface',
          reward && cn('flex', wide ? 'items-center gap-3' : 'flex-col gap-1'),
        )}
      >
        {reward && <RewardArt emoji={reward.emoji} className={cn('size-20', !wide && 'self-center')} />}
        {value}
      </dd>
    </div>
  )
}
