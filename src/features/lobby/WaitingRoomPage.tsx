import { Check, Copy, LogOut, Share2 } from 'lucide-react'
import { useState } from 'react'
import { FlashMessage } from '@/components/layout/FlashMessage'
import { PageHeader } from '@/components/layout/PageHeader'
import { PageSection } from '@/components/layout/PageSection'
import { Avatar, Button, Card, cardClasses } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useCurrentChallenge, useWaitForPartner } from '@/hooks/useChallenges'
import { formatNumber } from '@/constants/activities'
import { cn } from '@/lib/cn'
import { formatDateBR } from '@/lib/dates'
import { signOut } from '@/services/auth.service'
import { buildInviteLink } from '@/services/challenges.service'
import { CancelWaitingSheet } from './CancelWaitingSheet'

/** Tela de quem criou o desafio enquanto o parceiro não entra. */
export function WaitingRoomPage() {
  const { challenge, me } = useChallenge()
  const [copied, setCopied] = useState(false)
  const [confirmingCancel, setConfirmingCancel] = useState(false)

  // Atualização ao vivo (Realtime) + consulta a cada 15s como plano B.
  useWaitForPartner(challenge.id)
  useCurrentChallenge({ refetchInterval: 15_000 })

  const inviteLink = buildInviteLink(challenge.invite_code)
  const x1Reward = challenge.rewards.find((reward) => reward.kind === 'x1')
  const coopReward = challenge.rewards.find((reward) => reward.kind === 'coop')

  async function handleShare() {
    const text = `Bora fazer o desafio "${challenge.name}" comigo no DuoFit? Código: ${challenge.invite_code}`
    // Web Share API abre o menu nativo (WhatsApp etc.) no celular.
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Convite DuoFit', text, url: inviteLink })
        return
      } catch {
        // Usuário fechou o menu: segue para copiar o link.
      }
    }
    await copyToClipboard(inviteLink)
  }

  async function copyToClipboard(value: string) {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-10">
      <PageHeader
        eyebrow="Sala de espera"
        title={challenge.name}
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
        {/* Status da dupla */}
        <Card className="flex flex-col items-center gap-4 py-6 text-center">
          <div className="flex items-center">
            <Avatar name={me.profile.display_name} src={me.profile.avatar_url} color={me.color} size="lg" />
            <span className="-ml-2 inline-flex size-14 items-center justify-center rounded-full border-2 border-dashed border-teal-accent bg-secondary-soft font-display text-headline-md font-extrabold text-secondary">
              ?
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <p className="flex items-center justify-center gap-2 font-display text-headline-md tracking-tight text-on-surface">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal-accent opacity-75" />
                <span className="relative inline-flex size-2.5 rounded-full bg-teal-accent" />
              </span>
              Aguardando seu parceiro…
            </p>
            <p className="text-body-sm text-on-surface-variant">
              Quando o código for usado, o desafio começa e esta tela muda sozinha.
            </p>
          </div>
        </Card>

        {/* Código de convite */}
        <PageSection title="Código de convite" aside="Toque para copiar">
          <Card className="flex flex-col gap-4">
            {/* Borda tracejada: lembra um "ingresso" para entregar ao parceiro. */}
            <button
              type="button"
              onClick={() => void copyToClipboard(challenge.invite_code)}
              className="flex items-center justify-center gap-3 rounded-md border-2 border-dashed border-coral bg-primary-soft py-4 transition-transform duration-[120ms] active:scale-[0.98]"
              aria-label="Copiar código de convite"
            >
              <span className="font-mono text-display-md tracking-[0.2em] text-primary">#{challenge.invite_code}</span>
              {copied ? <Check className="size-5 text-success" /> : <Copy className="size-5 text-primary" />}
            </button>
            <Button fullWidth onClick={() => void handleShare()} leftIcon={<Share2 className="size-4" />}>
              {copied ? 'Copiado!' : 'Compartilhar convite'}
            </Button>
          </Card>
        </PageSection>

        {/* Resumo */}
        <PageSection title="Resumo do desafio">
          <dl className="grid grid-cols-2 gap-3">
            <SummaryTile label="Início" value={formatDateBR(challenge.start_date)} />
            <SummaryTile label="Duração" value={`${challenge.duration_days} dias`} />
            <SummaryTile
              tone="coral"
              label="Prêmio do Vencedor"
              value={x1Reward ? `${x1Reward.emoji} ${x1Reward.title}` : '—'}
            />
            <SummaryTile
              tone="cooperative"
              label={`Meta ${formatNumber(challenge.coop_goal_pts)} pts`}
              value={coopReward ? `${coopReward.emoji} ${coopReward.title}` : '—'}
            />
          </dl>
        </PageSection>

        <Button variant="ghost" onClick={() => setConfirmingCancel(true)}>
          Cancelar desafio
        </Button>
      </main>

      {confirmingCancel && (
        <CancelWaitingSheet
          challengeId={challenge.id}
          challengeName={challenge.name}
          onClose={() => setConfirmingCancel(false)}
        />
      )}
    </div>
  )
}

const TILE_LABEL = { default: 'text-on-surface-variant', coral: 'text-primary', cooperative: 'text-tertiary' }

/** Quadro do resumo: rótulo pequeno colorido e valor em destaque. */
function SummaryTile({
  label,
  value,
  tone = 'default',
}: {
  label: string
  value: string
  tone?: 'default' | 'coral' | 'cooperative'
}) {
  return (
    <div className={cardClasses({ tone, className: 'flex flex-col gap-1 p-3.5' })}>
      <dt className={cn('font-display text-label-sm font-extrabold tracking-wide uppercase', TILE_LABEL[tone])}>
        {label}
      </dt>
      <dd className="font-display text-title-md tracking-tight text-on-surface">{value}</dd>
    </div>
  )
}
