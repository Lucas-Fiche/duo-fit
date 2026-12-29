import type { ReactNode } from 'react'
import { GoalArt } from '@/components/brand/GoalArt'
import { cn } from '@/lib/cn'

/** Cores de cada meta: azul para água, cinza-azulado para peso. */
const TONES = {
  water: 'border-water-line bg-water-soft',
  weight: 'border-slate-300 bg-slate-100',
}

type GoalCardProps = {
  goal: keyof typeof TONES
  title: string
  /** Texto e destaque, ao lado da ilustração. */
  children: ReactNode
  /** Botão e avisos, na largura toda. */
  footer?: ReactNode
}

/** Moldura dos cards de "Metas pessoais": título, texto, ilustração e ação. */
export function GoalCard({ goal, title, children, footer }: GoalCardProps) {
  return (
    <article className={cn('flex flex-col gap-3.5 rounded-2xl border-2 border-b-4 p-4', TONES[goal])}>
      <div className="flex items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <h3 className="font-display text-headline-md tracking-tight text-on-surface">{title}</h3>
          {children}
        </div>
        {/* Coluna de largura fixa: os textos dos dois cards quebram na mesma linha. */}
        <div className="flex w-[29%] max-w-28 shrink-0 justify-center">
          <GoalArt goal={goal} className={goal === 'water' ? 'w-[76%]' : 'w-full'} />
        </div>
      </div>
      {footer}
    </article>
  )
}
