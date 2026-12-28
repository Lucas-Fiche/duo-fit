import tugRopeUrl from '@/assets/mascots/tug-rope.webp'
import { cn } from '@/lib/cn'

/**
 * A corda do cabo de guerra: uma imagem só, de mão a mão, atrás dos mascotes.
 * As artes não trazem o trecho que sai da mão, então não há emenda para desalinhar
 * e a espessura é a mesma dos dois lados. A altura (centro em 52% do quadro) vale
 * para todas as duplas; `className` diz onde ela começa e termina.
 */
export function TugRope({ className }: { className: string }) {
  return (
    <span aria-hidden className={cn('absolute top-[50.15%] h-[3.63%]', className)}>
      <img
        src={tugRopeUrl}
        alt=""
        width={960}
        height={36}
        decoding="async"
        draggable={false}
        className="size-full object-cover select-none"
      />
    </span>
  )
}
