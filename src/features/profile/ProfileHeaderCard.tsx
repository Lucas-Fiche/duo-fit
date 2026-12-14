import { Check, Link2, Pencil } from 'lucide-react'
import { useState } from 'react'
import { Avatar, buttonClasses, Card, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useRequiredUser } from '@/contexts/AuthContext'
import { useMyProfile } from '@/hooks/useProfile'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'

/** Topo do Perfil: foto, nome, e-mail e com quem está no desafio (ou o código, se ainda falta o parceiro). */
export function ProfileHeaderCard({ onEdit }: { onEdit: () => void }) {
  const user = useRequiredUser()
  const { challenge, me, partner } = useChallenge()
  const { data: profile, isLoading } = useMyProfile()
  const [copied, setCopied] = useState(false)

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(challenge.invite_code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Sem permissão de área de transferência: o código continua visível na tela.
    }
  }

  if (isLoading || !profile) return <Skeleton className="h-60 rounded-2xl" />

  return (
    // Card no tom da pessoa (coral ou turquesa), como o placar da Home.
    <Card tone={me.color} className="flex flex-col items-center gap-3 pt-6 text-center">
      <button type="button" onClick={onEdit} className="relative" aria-label="Editar foto e nome">
        <Avatar name={profile.display_name} src={profile.avatar_url} color={me.color} size="xl" />
        <span className="absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-full border-4 border-white bg-on-surface text-white">
          <Pencil className="size-3.5" aria-hidden />
        </span>
      </button>

      <div className="flex flex-col gap-0.5">
        <h2 className="font-display text-headline-lg font-black tracking-tight text-on-surface">
          {profile.display_name}
        </h2>
        <span className="text-body-md text-on-surface-variant">{user.email}</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {partner && (
          <span
            className={cn(
              'inline-flex items-center gap-1.5 font-display text-label-lg font-extrabold',
              PARTNER_STYLES[partner.color].text,
            )}
          >
            <span className={cn('size-2.5 rounded-full', PARTNER_STYLES[partner.color].solid)} aria-hidden />
            {/* Texto num nó só: dentro do flex, o espaço antes do nome sumia ("comAna"). */}
            <span>{`Em desafio com ${firstName(partner.profile.display_name)}`}</span>
          </span>
        )}
        {/* Com a dupla completa o convite já foi usado: o código não serve mais para nada. */}
        {!partner && (
          <button
            type="button"
            onClick={copyCode}
            className={buttonClasses({ variant: 'tonal', size: 'sm' })}
            aria-label={`Copiar código do desafio ${challenge.invite_code}`}
          >
            <span className="font-mono">{`#${challenge.invite_code}`}</span>
            {copied ? <Check className="size-4 text-success" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
          </button>
        )}
      </div>
    </Card>
  )
}
