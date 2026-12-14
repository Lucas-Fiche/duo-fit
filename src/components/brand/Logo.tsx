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

/**
 * `md`: marca ao lado do nome (cabeçalhos). `lg`: marca grande em cima do
 * nome, para a tela de entrada.
 */
export function Logo({ size = 'md', className }: { size?: 'md' | 'lg'; className?: string }) {
  const isLarge = size === 'lg'
  return (
    <div className={cn('flex items-center', isLarge ? 'flex-col gap-1' : 'gap-2', className)}>
      <LogoMark className={isLarge ? 'size-20' : 'size-10'} />
      <span
        className={cn(
          'font-display font-black tracking-tight',
          isLarge ? 'text-[40px] leading-[46px]' : 'text-headline-lg',
        )}
      >
        <span className="text-primary">Duo</span>
        <span className="text-secondary">Fit</span>
      </span>
    </div>
  )
}
