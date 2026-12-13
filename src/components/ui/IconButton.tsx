import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Texto para leitores de tela (o botão só mostra o ícone). */
  label: string
  children: ReactNode
}

/** Botão redondo só com ícone (voltar, fechar, editar). */
export function IconButton({ label, className, children, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-full',
        'bg-surface-container-low text-on-surface transition duration-[120ms] hover:bg-surface-container',
        'disabled:opacity-40',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}
