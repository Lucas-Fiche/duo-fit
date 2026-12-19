import heartUrl from '@/assets/brand/duofit-heart.webp'
import { cn } from '@/lib/cn'

/**
 * Marca do DuoFit: dois laços em forma de coração (coral + turquesa) que se
 * entrelaçam no roxo, a cor do que o casal conquista junto. É a mesma
 * imagem dos ícones do app (public/icons).
 */
// Tamanho em prop pelo mesmo motivo do Spinner: o cn() não resolve conflitos.
const MARK_SIZES = { md: { px: 48, className: 'size-12' }, lg: { px: 80, className: 'size-20' } } as const

export function LogoMark({ size = 'md', className }: { size?: keyof typeof MARK_SIZES; className?: string }) {
  const { px, className: sizeClass } = MARK_SIZES[size]
  return (
    <img
      src={heartUrl}
      alt=""
      aria-hidden
      width={px}
      height={px}
      decoding="async"
      className={cn(sizeClass, 'object-contain', className)}
    />
  )
}

/**
 * `md`: marca ao lado do nome (cabeçalhos). `lg`: marca grande em cima do
 * nome, para a tela de entrada.
 */
export function Logo({
  size = 'md',
  className,
  as: Tag = 'div',
}: {
  size?: 'md' | 'lg'
  className?: string
  /** h1: a marca é o título principal da tela (Login), com o mesmo visual. */
  as?: 'div' | 'h1'
}) {
  const isLarge = size === 'lg'
  return (
    <Tag className={cn('flex items-center', isLarge ? 'flex-col gap-1' : 'gap-2', className)}>
      <LogoMark size={isLarge ? 'lg' : 'md'} />
      <span
        className={cn(
          'font-display font-black tracking-tight',
          isLarge ? 'text-[40px] leading-[46px]' : 'text-headline-lg',
        )}
      >
        <span className="text-primary">Duo</span>
        <span className="text-secondary">Fit</span>
      </span>
    </Tag>
  )
}
