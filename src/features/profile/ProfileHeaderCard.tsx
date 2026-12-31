import { Pencil } from 'lucide-react'
import { Avatar, Card, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useRequiredUser } from '@/contexts/AuthContext'
import { useMyProfile } from '@/hooks/useProfile'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'

/**
 * Topo do Perfil: foto, nome, e-mail e com quem a pessoa faz dupla.
 *
 * O Perfil só abre com o desafio em andamento, e o desafio só fica em
 * andamento quando todos entram. Então aqui a dupla está sempre completa e
 * os convites já foram usados: os códigos ficam na Sala de espera, que é
 * onde a pessoa está enquanto aguarda.
 */
export function ProfileHeaderCard({ onEdit }: { onEdit: () => void }) {
  const user = useRequiredUser()
  const { me, partner } = useChallenge()
  const { data: profile, isLoading } = useMyProfile()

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

      {partner && (
        <div className="mt-1 flex w-full items-center justify-center gap-3 border-t-2 border-stroke pt-4">
          <Avatar name={partner.profile.display_name} src={partner.profile.avatar_url} color={partner.color} size="sm" />
          <p className="flex min-w-0 flex-col text-left">
            <span className="text-body-sm text-on-surface-variant">Sua dupla</span>
            <span className="truncate font-display text-title-md tracking-tight text-on-surface">
              {firstName(partner.profile.display_name)}
            </span>
          </p>
        </div>
      )}
    </Card>
  )
}
