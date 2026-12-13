import { cn } from '@/lib/cn'

/**
 * Marca do DuoFit: dois círculos (coral + turquesa) cuja interseção roxa
 * representa o que o casal conquista junto.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn('size-12', className)}>
      <defs>
        <clipPath id="duofit-left">
          <circle cx="24" cy="32" r="16" />
        </clipPath>
      </defs>
      <circle cx="24" cy="32" r="16" fill="#FF5A36" />
      <circle cx="40" cy="32" r="16" fill="#0D9488" />
      <circle cx="40" cy="32" r="16" fill="#732EE4" clipPath="url(#duofit-left)" />
    </svg>
  )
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
