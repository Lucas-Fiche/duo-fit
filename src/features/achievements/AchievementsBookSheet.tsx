import { Sparkles, Swords, Trophy, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Mascot } from '@/components/brand/Mascot'
import { Button, ProgressBar, QueryError, Sheet, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import type { AchievementScope } from '@/constants/achievements'
import { useAchievementBook } from '@/hooks/useAchievements'
import type { AchievementItem } from '@/lib/achievements'
import { firstName } from '@/lib/names'
import { AchievementCard } from './AchievementCard'
import { AchievementDetailSheet } from './AchievementDetailSheet'

const SECTIONS: { scope: AchievementScope; title: string; icon: LucideIcon }[] = [
  { scope: 'couple', title: 'Conquistas do Casal', icon: Trophy },
  { scope: 'duel', title: 'Conquistas de Duelo', icon: Swords },
  { scope: 'individual', title: 'Individuais', icon: Sparkles },
]

/**
 * O álbum de medalhas do casal, em tela (quase) cheia. Tocar numa medalha
 * abre o detalhe por cima, numa segunda folha.
 */
export function AchievementsBookSheet({ onClose }: { onClose: () => void }) {
  const { challenge, partner } = useChallenge()
  const query = useAchievementBook()
  const book = query.data
  const [selected, setSelected] = useState<AchievementItem | null>(null)

  return (
    <>
      <Sheet
        title="Livro de Conquistas 📖"
        description="Suas medalhas ficam aqui para sempre. Colecione e celebre!"
        hero={<Mascot pose="goal-reached" className="w-28" />}
        onClose={onClose}
        fullHeight
        footer={
          <Button variant="outline" fullWidth onClick={onClose}>
            Fechar
          </Button>
        }
      >
        {!book ? (
          query.error ? <QueryError query={query} /> : <BookSkeleton />
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <ProgressBar value={book.unlocked} max={book.total} thick label="Conquistas desbloqueadas" />
              <p className="text-center text-body-sm font-bold text-on-surface-variant">
                <span className="text-tertiary">{book.unlocked}</span> de {book.total} conquistas desbloqueadas
              </p>
            </div>

            {SECTIONS.map(({ scope, title, icon }) => (
              <BookSection
                key={scope}
                title={title}
                icon={icon}
                items={book[scope]}
                timezone={challenge.timezone}
                onSelect={setSelected}
              />
            ))}
          </>
        )}
      </Sheet>

      {/* Fora do <dialog> do livro: cada folha cuida só do próprio fechamento. */}
      {selected && (
        <AchievementDetailSheet
          item={selected}
          partnerName={partner ? firstName(partner.profile.display_name) : null}
          timezone={challenge.timezone}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  )
}

type BookSectionProps = {
  title: string
  icon: LucideIcon
  items: AchievementItem[]
  timezone: string
  onSelect: (item: AchievementItem) => void
}

function BookSection({ title, icon: Icon, items, timezone, onSelect }: BookSectionProps) {
  if (items.length === 0) return null
  const unlocked = items.filter((item) => item.mine.times > 0).length
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-display text-[17px] font-extrabold tracking-tight text-on-surface">
          <Icon className="size-5 shrink-0 text-tertiary" aria-hidden />
          {title}
        </h3>
        <span className="text-body-sm font-bold text-on-surface-variant tabular-nums">
          {unlocked}/{items.length}
        </span>
      </div>
      <ul className="grid grid-cols-3 gap-2.5">
        {items.map((item) => (
          <li key={item.definition.key} className="flex">
            <AchievementCard item={item} timezone={timezone} onSelect={() => onSelect(item)} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function BookSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-4">
      <Skeleton className="h-4 w-full rounded-full" />
      <div className="grid grid-cols-3 gap-2.5">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-36 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}
