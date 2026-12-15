import { Droplet } from 'lucide-react'
import { ActivityIcon, Card } from '@/components/ui'
import { formatLiters } from '@/constants/water'
import { firstName } from '@/lib/names'
import type { FeedItem, MemberWithProfile } from '@/types/domain'
import { CheckInCardHeader } from './CheckInCardHeader'
import { FeedPhoto } from './FeedPhoto'
import { ReactionBar } from './ReactionBar'

type WaterCheckInCardProps = {
  item: FeedItem
  author: MemberWithProfile
  isMine: boolean
  priority?: boolean
}

/** Card compacto da Meta de Água no Feed: litros bebidos em destaque, foto só se houver. */
export function WaterCheckInCard({ item, author, isMine, priority = false }: WaterCheckInCardProps) {
  const name = firstName(author.profile.display_name)

  return (
    <Card className="flex flex-col gap-3">
      <CheckInCardHeader item={item} author={author} isMine={isMine} />

      <div className="flex items-center gap-3 rounded-md border-2 border-water-line bg-water-container px-3 py-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-water-shade text-white">
          <Droplet className="size-[18px] fill-current" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="tabular font-display text-label-lg font-extrabold text-balance text-on-water-container">
            💧 {formatLiters(item.water_ml ?? 0)} concluídos — Meta batida!
          </span>
          <span className="inline-flex items-center gap-1 text-body-sm text-on-water-container">
            <ActivityIcon icon={item.activity?.icon ?? 'droplet'} className="size-3.5" />
            {item.activity?.name ?? 'Meta de Água'}
          </span>
        </div>
      </div>

      {item.photoUrl && (
        <FeedPhoto key={item.photoUrl} src={item.photoUrl} alt={`Foto do check-in de ${name}`} priority={priority} />
      )}

      {item.caption && <p className="text-body-md text-pretty text-on-surface">{item.caption}</p>}

      <div className="border-t-2 border-stroke pt-3 empty:hidden">
        <ReactionBar checkInId={item.id} reactions={item.reactions} isMine={isMine} />
      </div>
    </Card>
  )
}
