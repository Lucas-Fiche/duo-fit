import { useSeen } from '@/hooks/useSeen'
import { cn } from '@/lib/cn'

/**
 * Água que enche a caixa azul quando o card aparece na tela. São duas camadas de onda que
 * sobem juntas, em sentidos opostos, até acalmar perto do topo (.water-fill, em index.css).
 * Só decoração: fica atrás do conteúdo, e a caixa precisa de `relative` e `overflow-hidden`.
 */
export function WaterFill() {
  const [ref, seen] = useSeen<HTMLSpanElement>()
  return (
    <span ref={ref} aria-hidden className={cn('water-fill', seen && 'is-running')}>
      <span className="water-wave water-wave-back" />
      <span className="water-wave" />
    </span>
  )
}
