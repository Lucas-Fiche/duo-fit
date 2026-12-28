import { buttonClasses } from '@/components/ui'

// Botões compactos das linhas do Status de Hoje (ícone some abaixo de 360px, menos margem abaixo de 390px), todos com a mesma altura
// (h-9) para as duas linhas ficarem alinhadas. A hierarquia vem da cor:

/** Ação do dia ("Fazer check-in"): coral cheio, tátil. */
export const rowPrimaryAction = buttonClasses({
  variant: 'primary',
  size: 'sm',
  className: 'whitespace-nowrap max-[389px]:px-2.5',
})

/** Minha ação depois de treinar ("Registrar"): coral claro, um degrau abaixo. */
export const rowSoftAction = buttonClasses({
  variant: 'soft',
  size: 'sm',
  className: 'whitespace-nowrap max-[389px]:px-2.5',
})

/** Ações sobre o parceiro ("Ver treino", "Cutucar"): branco neutro, sem disputar com a minha. */
export const rowNeutralAction = buttonClasses({
  variant: 'tonal',
  size: 'sm',
  className: 'whitespace-nowrap max-[389px]:px-2.5',
})
