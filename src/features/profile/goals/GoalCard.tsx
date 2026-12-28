import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { GoalArt } from '@/components/brand/GoalArt'
import { cn } from '@/lib/cn'

/** Cores de cada meta: azul para água, cinza-azulado para peso. */
const TONES = {
  water: { card: 'border-water-line bg-water-soft', pill: 'border-water-line bg-water-container text-on-water-container' },
  weight: { card: 'border-slate-300 bg-slate-100', pill: 'border-slate-300 bg-slate-200 text-slate-700' },
}

const STATUS_TONES = {
  neutral: 'border-slate-300 bg-slate-100 text-slate-700',
  pending: 'border-coral-line bg-primary-soft text-primary',
  done: 'border-success-line bg-success-container text-on-success-container',
}

type GoalCardProps = {
  goal: keyof typeof TONES
  icon: LucideIcon
  /** Etiqueta em caixa alta, à esquerda. */
  label: string
  /** Etiqueta da direita (ex.: "Semana 1 • Pendente"). */
  status: { text: string; tone: keyof typeof STATUS_TONES }
  title: string
  /** Texto e destaque, ao lado da ilustração. */
  children: ReactNode
  /** Botão e avisos, na largura toda. */
  footer?: ReactNode
}

const PILL = 'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-display text-label-sm font-extrabold whitespace-nowrap'

/** Moldura dos cards de "Metas pessoais": etiquetas, título, texto, ilustração e ação. */
export function GoalCard({ goal, icon: Icon, label, status, title, children, footer }: GoalCardProps) {
  const tone = TONES[goal]
  return (
    <article className={cn('overflow-hidden rounded-2xl border-2 border-b-4', tone.card)}>
      {goal === 'water' && <div className="h-1.5 bg-linear-to-r from-water-fill to-water" aria-hidden />}
      <div className="flex flex-col gap-3.5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={cn(PILL, 'uppercase', tone.pill)}>
            <Icon className="size-3.5" aria-hidden /> {label}
          </span>
          <span className={cn(PILL, STATUS_TONES[status.tone])}>{status.text}</span>
        </div>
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
      </div>
    </article>
  )
}
