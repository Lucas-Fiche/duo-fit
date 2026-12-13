import heartUrl from '@/assets/brand/duofit-heart.webp'
import { cn } from '@/lib/cn'

/**
 * Marca do DuoFit: dois laços em forma de coração (coral + turquesa) que se
 * entrelaçam no roxo, a cor do que o casal conquista junto. É a mesma
 * imagem dos ícones do app (public/icons).
 */
export function LogoMark({ className }: { className?: string }) {
  return <img src={heartUrl} alt="" aria-hidden className={cn('size-12 object-contain', className)} />
}

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <LogoMark className="size-10" />
      <span className="font-display text-headline-lg">
        <span className="text-primary">Duo</span>
        <span className="text-secondary">Fit</span>
      </span>
    </div>
  )
}
