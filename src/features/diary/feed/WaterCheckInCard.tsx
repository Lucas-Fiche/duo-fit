import { memo } from 'react'
import { GoalArt } from '@/components/brand/GoalArt'
import { Card } from '@/components/ui'
import { formatLiters } from '@/constants/water'
import type { FeedItem, MemberWithProfile } from '@/types/domain'
import { CheckInCardHeader } from './CheckInCardHeader'
import { ReactionBar } from './ReactionBar'
import { WaterFill } from './WaterFill'

type WaterCheckInCardProps = {
  item: FeedItem
  author: MemberWithProfile
  isMine: boolean
  onRemove?: (item: FeedItem) => void
}

/**
 * Card compacto da Meta de Água no Feed (a água não tem foto): caixa que se enche de
 * água, meta batida e os litros. Do casal adversário os litros não vêm, e fica só a meta batida.
 */
export const WaterCheckInCard = memo(function WaterCheckInCard({ item, author, isMine, onRemove }: WaterCheckInCardProps) {
  const waterMl = item.details?.water_ml

  return (
    <Card className="flex flex-col gap-3">
      <CheckInCardHeader item={item} author={author} isMine={isMine} onRemove={onRemove && (() => onRemove(item))} />

      <div className="relative flex items-center gap-3 overflow-hidden rounded-md border-2 border-water-line bg-water-soft px-4 pt-4 pb-3">
        <WaterFill />
        <GoalArt goal="water" className="relative w-10" />
        <div className="relative flex min-w-0 flex-col gap-0.5 text-on-water-container">
          <p className="font-display text-title-md tracking-tight text-balance">
            {item.activity?.name ?? 'Meta de Água'} batida!
          </p>
          {waterMl != null && <p className="tabular text-body-md">{formatLiters(waterMl)} bebidos</p>}
        </div>
      </div>

      {item.caption && <p className="text-body-md text-pretty text-on-surface">{item.caption}</p>}

      <div className="border-t-2 border-stroke pt-3 empty:hidden">
        <ReactionBar checkInId={item.id} reactions={item.reactions} isMine={isMine} />
      </div>
    </Card>
  )
})
