import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Texto para leitores de tela (o botão só mostra o ícone). */
  label: string
  /** Redondo (barra de título dos modais em etapas) em vez de quadrado com cantos arredondados. */
  round?: boolean
  children: ReactNode
}

/** Botão tátil só com ícone (voltar, fechar, editar). */
export function IconButton({ label, round = false, className, children, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'press-3d inline-flex size-10 shrink-0 items-center justify-center [--press-depth:2px]',
        'border-2 border-stroke bg-surface-container-lowest text-on-surface',
        round ? 'rounded-full' : 'rounded-md',
        'disabled:opacity-40',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
