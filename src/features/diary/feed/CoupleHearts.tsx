import { Heart } from 'lucide-react'
import { useSeen } from '@/hooks/useSeen'
import { cn } from '@/lib/cn'

/**
 * Corações do card de Treino em Casal. Quando o card aparece na tela, eles
 * sobem de baixo para cima: os pequenos somem no caminho e os dois maiores
 * terminam cruzados no centro do topo (.couple-hearts, em index.css). Só decoração.
 */
export function CoupleHearts() {
  const [ref, seen] = useSeen<HTMLSpanElement>()
  return (
    <span ref={ref} aria-hidden className={cn('couple-hearts', seen && 'is-running')}>
      <Heart className="couple-heart-small" />
      <Heart className="couple-heart-small" />
      <Heart className="couple-heart-small" />
      <Heart className="couple-heart-small" />
      <span className="couple-heart">
        <Heart />
      </span>
      <span className="couple-heart">
        <Heart />
      </span>
    </span>
  )
}
