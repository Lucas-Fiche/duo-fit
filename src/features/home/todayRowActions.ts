import { buttonClasses } from '@/components/ui'

/** Ação principal da linha ("Fazer agora", "Cutucar"): coral cheio, tátil. */
export const rowPrimaryAction = buttonClasses({ variant: 'primary', size: 'sm' })

/** Ação secundária da linha ("Ver e reagir", "Registrar mais"): branco com borda, tátil. */
export const rowSecondaryAction = buttonClasses({ variant: 'outline', size: 'sm' })
