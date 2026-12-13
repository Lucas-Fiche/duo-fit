import { createElement } from 'react'
import { getActivityIcon } from '@/constants/activities'

/** Ícone de uma atividade a partir da chave salva no banco ("dumbbell"). */
export function ActivityIcon({ icon, className }: { icon: string; className?: string }) {
  return createElement(getActivityIcon(icon), { className, 'aria-hidden': true })
}
