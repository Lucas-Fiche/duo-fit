import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Spinner } from './Spinner'

type Variant = 'primary' | 'outline' | 'tonal' | 'cooperative' | 'secondary' | 'ghost' | 'danger' | 'danger-outline'
type Size = 'md' | 'lg'

const VARIANTS: Record<Variant, string> = {
  // Laranja/coral forte: ações principais ("Publicar Check-in")
  primary: 'bg-primary text-on-primary shadow-fab hover:brightness-110',
  // Borda coral com fundo suave ("Tirar foto agora")
  outline: 'border border-primary bg-primary-soft text-primary hover:bg-primary/10',
  // Cinza discreto ("Anexar print")
  tonal: 'bg-surface-container-low text-on-surface hover:bg-surface-container',
  // Roxo: Day Off e metas cooperativas
  cooperative: 'bg-tertiary text-on-tertiary hover:brightness-110',
  // Turquesa: ações do parceiro B
  secondary: 'bg-secondary text-on-secondary hover:brightness-110',
  ghost: 'text-primary hover:bg-primary-soft',
  // Vermelho: ações destrutivas ("Cancelar desafio definitivamente")
  danger: 'bg-error text-on-error hover:brightness-110',
  // Vermelho só na borda: abre a confirmação de uma ação destrutiva
  'danger-outline': 'border border-error text-error hover:bg-error-container',
}

const SIZES: Record<Size, string> = {
  md: 'h-10 px-4 text-label-lg',
  lg: 'h-12 px-5 text-label-lg',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
  fullWidth?: boolean
  isLoading?: boolean
  leftIcon?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'lg',
  fullWidth,
  isLoading,
  leftIcon,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-body font-semibold',
        'transition duration-[120ms] ease-out active:scale-[0.98]',
        'disabled:pointer-events-none disabled:opacity-50',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        VARIANTS[variant],
        SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {isLoading ? <Spinner className="size-4" /> : leftIcon}
      {children}
    </button>
  )
}
