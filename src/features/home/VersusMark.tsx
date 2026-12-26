import vsGoldUrl from '@/assets/brand/vs-gold.webp'
import { cn } from '@/lib/cn'

/** VS dourado do placar (WebP de 192px, ~11 KB). Decorativo; o tamanho vem de quem usa. */
export function VersusMark({ className }: { className: string }) {
  return (
    <img
      src={vsGoldUrl}
      alt=""
      width={80}
      height={80}
      decoding="async"
      draggable={false}
      className={cn('object-contain drop-shadow-sm select-none', className)}
    />
  )
}
