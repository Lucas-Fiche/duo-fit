import { Heart } from 'lucide-react'
import { cn } from '@/lib/cn'
import { useSeen } from '@/hooks/useSeen'

/**
 * Dois corações na borda do card de Treino em Casal. Quando o card aparece na
 * tela, cada um dá algumas voltas para um lado e os dois se encontram no topo,
 * onde ficam parados (.couple-hearts, em index.css). Só decoração.
 */
export function CoupleHearts() {
  const [ref, seen] = useSeen<HTMLSpanElement>()
  return (
    <span ref={ref} aria-hidden className={cn('couple-hearts', seen && 'is-running')}>
      <span className="couple-heart">
        <Heart />
      </span>
      <span className="couple-heart">
        <Heart />
      </span>
    </span>
  )
}
