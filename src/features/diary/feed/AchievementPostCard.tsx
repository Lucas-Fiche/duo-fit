import { memo } from 'react'
import { BookOpen } from 'lucide-react'
import { Avatar, Button } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { AchievementMedal } from '@/features/achievements/AchievementMedal'
import { MEDAL_TONES } from '@/features/achievements/medalStyles'
import { cn } from '@/lib/cn'
import { formatRelativeDateTime } from '@/lib/dates'
import { firstName } from '@/lib/names'
import type { AchievementPost } from './achievementPosts'

type Props = {
  post: AchievementPost
  /** Atalho para o Livro de Conquistas. */
  onOpenBook: () => void
}

/**
 * Postagem de conquista no Feed: quem desbloqueou (ou "o casal"), a medalha,
 * o nome, a frase da conquista e o atalho para o Livro. O fundo usa a cor de
 * apoio da medalha, então cada conquista tem o seu tom.
 */
export const AchievementPostCard = memo(function AchievementPostCard({ post, onOpenBook }: Props) {
  const { challenge, me, partner } = useChallenge()
  const { definition, ownerId, unlockedAt } = post
  const tone = MEDAL_TONES[definition.tone]
  const owner = ownerId === me.user_id ? me : ownerId === partner?.user_id ? partner : null
  const isCouple = ownerId === null

  const who = isCouple
    ? 'Conquista do casal'
    : owner === me
      ? 'Você desbloqueou'
      : `${firstName(owner?.profile.display_name ?? 'Seu parceiro')} desbloqueou`

  return (
    <article className={cn('flex flex-col gap-3 rounded-2xl border-2 border-b-4 p-4', tone.soft)}>
      <header className="flex items-center gap-3">
        {isCouple ? (
          // Os dois avatares sobrepostos: a conquista é do casal.
          <span className="flex shrink-0 -space-x-3">
            <Avatar name={me.profile.display_name} src={me.profile.avatar_url} color={me.color} size="sm" />
            {partner && (
              <Avatar
                name={partner.profile.display_name}
                src={partner.profile.avatar_url}
                color={partner.color}
                size="sm"
              />
            )}
          </span>
        ) : (
          owner && (
            <Avatar name={owner.profile.display_name} src={owner.profile.avatar_url} color={owner.color} size="sm" />
          )
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-display text-title-md tracking-tight text-on-surface">{who}</span>
          <span className="text-body-sm text-on-surface-variant">
            🏆 Nova conquista ·{' '}
            <time dateTime={unlockedAt}>{formatRelativeDateTime(unlockedAt, challenge.timezone)}</time>
          </span>
        </div>
      </header>

      <div className="flex items-center gap-4">
        <AchievementMedal definition={definition} unlocked size="lg" />
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className={cn('font-display text-headline-md tracking-tight', tone.text)}>{definition.name}</h3>
          <p className="text-body-md text-pretty text-on-surface">{definition.phrase}</p>
        </div>
      </div>

      <Button variant="tonal" size="md" fullWidth leftIcon={<BookOpen className="size-4" />} onClick={onOpenBook}>
        Ver no Livro de Conquistas
      </Button>
    </article>
  )
})
