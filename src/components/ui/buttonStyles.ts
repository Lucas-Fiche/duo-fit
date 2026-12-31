import { cn } from '@/lib/cn'

export type ButtonVariant =
  | 'primary'
  | 'soft'
  | 'outline'
  | 'tonal'
  | 'cooperative'
  | 'secondary'
  | 'blue'
  | 'water'
  | 'ghost'
  | 'danger'
  | 'danger-outline'
export type ButtonSize = 'sm' | 'md' | 'lg'

/**
 * Estilo tátil (Duolingo): os botões cheios e os brancos com borda têm uma
 * base mais escura (`press-3d`, em index.css) e afundam ao toque. O ghost
 * é só texto, sem base.
 */
const VARIANTS: Record<ButtonVariant, string> = {
  // Coral cheio: ações principais ("Publicar Check-in")
  primary: 'press-3d bg-coral text-white [--press-shade:var(--color-coral-shade)] hover:brightness-105',
  // Coral claro com borda: destaque suave, abaixo do coral cheio ("Registrar")
  soft: 'press-3d border-2 border-coral-line bg-primary-soft text-primary [--press-depth:3px] [--press-shade:var(--color-coral-line-strong)] hover:brightness-[0.98]',
  // Branco com borda e texto coral ("Tirar foto agora")
  outline:
    'press-3d border-2 border-stroke bg-surface-container-lowest text-primary [--press-depth:2px] hover:bg-primary-soft',
  // Branco com borda e texto escuro: secundário ("Voltar", "Anexar print")
  tonal:
    'press-3d border-2 border-stroke bg-surface-container-lowest text-on-surface [--press-depth:2px] hover:bg-surface-container-low',
  // Roxo: Day Off e metas cooperativas
  cooperative: 'press-3d bg-tertiary text-on-tertiary [--press-shade:var(--color-tertiary-shade)] hover:brightness-110',
  // Turquesa: ações do parceiro B
  secondary: 'press-3d bg-teal-accent text-white [--press-shade:var(--color-teal-shade)] hover:brightness-110',
  // Azul: ações de um casal azul (Duelo entre Casais)
  blue: 'press-3d bg-blue-accent text-white [--press-shade:var(--color-blue-shade)] hover:brightness-110',
  // Azul da água: ações da Meta de Hidratação
  water: 'press-3d bg-water text-white [--press-shade:var(--color-on-water-container)] hover:brightness-110',
  // Só texto (links de ação discretos)
  ghost: 'text-primary hover:bg-primary-soft active:scale-[0.98]',
  // Vermelho: ações destrutivas ("Descartar" check-in)
  danger: 'press-3d bg-error text-on-error [--press-shade:var(--color-error-shade)] hover:brightness-110',
  // Branco com texto vermelho: abre a confirmação de uma ação destrutiva
  'danger-outline':
    'press-3d border-2 border-stroke bg-surface-container-lowest text-error [--press-depth:2px] hover:bg-error-container',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 rounded-md px-3 text-[13px] leading-none',
  md: 'h-10 rounded-md px-4 text-[15px] leading-none',
  lg: 'h-12 rounded-2xl px-5 text-base leading-none',
}

/**
 * Classes de um botão, para usar também em <Link> com cara de botão
 * ("Fazer agora", "Ver treino e reagir").
 */
export function buttonClasses({
  variant = 'primary',
  size = 'lg',
  fullWidth,
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; fullWidth?: boolean; className?: string } = {}) {
  return cn(
    'inline-flex items-center justify-center gap-2 font-display font-extrabold select-none',
    'disabled:pointer-events-none disabled:opacity-50',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
    VARIANTS[variant],
    SIZES[size],
    fullWidth && 'w-full',
    className,
  )
}
