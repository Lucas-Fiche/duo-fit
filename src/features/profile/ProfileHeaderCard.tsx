import { Check, Link2, Pencil, UsersRound } from 'lucide-react'
import { Avatar, buttonClasses, Card, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useRequiredUser } from '@/contexts/AuthContext'
import { useCopyFeedback } from '@/hooks/useCopyFeedback'
import { useMyProfile } from '@/hooks/useProfile'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'

/**
 * Topo do Perfil: foto, nome, e-mail e a situação da dupla.
 *
 * O Perfil só abre com o desafio em andamento, e o desafio só fica em
 * andamento quando o parceiro entra. Então aqui a dupla está sempre
 * completa e o convite já foi usado (cada desafio é para 2 pessoas): o
 * código fica na Sala de espera, que é onde a pessoa está enquanto aguarda.
 */
export function ProfileHeaderCard({ onEdit }: { onEdit: () => void }) {
  const user = useRequiredUser()
  const { challenge, me, partner } = useChallenge()
  const { data: profile, isLoading } = useMyProfile()
  // Sem permissão de área de transferência: o código continua visível na tela.
  const { copied, copy } = useCopyFeedback()
  const copyCode = () => copy(challenge.invite_code)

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

      {partner ? (
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-display text-label-lg font-extrabold',
            PARTNER_STYLES[partner.color].softBg,
            PARTNER_STYLES[partner.color].text,
          )}
        >
          <UsersRound className="size-4" aria-hidden />
          Dupla completa com {firstName(partner.profile.display_name)}
        </span>
      ) : (
        // Segurança: se algum dia o Perfil abrir sem o parceiro, o convite continua à mão.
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
