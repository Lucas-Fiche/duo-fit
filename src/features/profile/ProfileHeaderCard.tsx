import { Check, Link2, Pencil } from 'lucide-react'
import { useState } from 'react'
import { Avatar, buttonClasses, Card, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useRequiredUser } from '@/contexts/AuthContext'
import { useMyProfile } from '@/hooks/useProfile'
import { cn } from '@/lib/cn'
import { PARTNER_STYLES } from '@/lib/partnerStyles'

/** Topo do Perfil: foto, nome e e-mail (e o código do convite, enquanto falta o parceiro). */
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
    // Card branco: a cor da pessoa aparece só no anel da foto e no botão de editar.
    <Card className="flex flex-col items-center gap-3 pt-6 text-center">
      <button type="button" onClick={onEdit} className="relative" aria-label="Editar foto e nome">
        <Avatar name={profile.display_name} src={profile.avatar_url} color={me.color} size="xl" thickRing />
        <span
          className={cn(
            'absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-full border-4 border-white',
            PARTNER_STYLES[me.color].solid,
          )}
        >
          <Pencil className="size-3.5" aria-hidden />
        </span>
      </button>

      <div className="flex flex-col gap-0.5">
        <h2 className="font-display text-headline-lg font-black tracking-tight text-on-surface">
          {profile.display_name}
        </h2>
        <span className="text-body-md text-on-surface-variant">{user.email}</span>
      </div>

      {/* Com a dupla completa o convite já foi usado: o código só aparece enquanto falta o parceiro. */}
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
    </Card>
  )
}
