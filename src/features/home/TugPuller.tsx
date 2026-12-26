import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Props = {
  side: 'left' | 'right'
  /** Este lado está na frente: o mascote dá puxões curtos na corda, para fora. */
  pulling: boolean
  className?: string
  children: ReactNode
}

/** Balanço de quem lidera. Fica em volta da imagem porque o espelhamento já usa o transform dela. */
export function TugPuller({ side, pulling, className, children }: Props) {
  return (
    <span
      className={cn(className, pulling && 'tug-pull')}
      style={{ '--tug-dir': side === 'left' ? -1 : 1 } as CSSProperties}
    >
      {children}
    </span>
  )
}
