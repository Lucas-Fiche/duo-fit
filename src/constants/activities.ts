import {
  Bike,
  Dumbbell,
  Footprints,
  Droplet,
  HeartPulse,
  Moon,
  Salad,
  Utensils,
  Waves,
  type LucideIcon,
} from 'lucide-react'
import type { ActivityDraft, ProofType } from '@/types/domain'

/**
 * Ícones disponíveis para as atividades. O banco guarda só a chave
 * (ex.: "dumbbell") e o front resolve o componente aqui.
 */
export const ACTIVITY_ICONS: Record<string, LucideIcon> = {
  dumbbell: Dumbbell,
  footprints: Footprints,
  bike: Bike,
  waves: Waves,
  'heart-pulse': HeartPulse,
  utensils: Utensils,
  salad: Salad,
  droplet: Droplet,
  moon: Moon,
}

export function getActivityIcon(key: string): LucideIcon {
  return ACTIVITY_ICONS[key] ?? Dumbbell
}

export const PROOF_LABELS: Record<ProofType, string> = {
  live_photo: 'Foto na hora',
  photo_or_print: 'Foto/Print',
  none: 'Sem foto',
}

/** Catálogo sugerido ao abrir a tela de Setup. */
export const DEFAULT_ACTIVITIES: ActivityDraft[] = [
  { id: 'musculacao', name: 'Musculação', icon: 'dumbbell', points: 2, proof: 'live_photo', countsAsWorkout: true },
  { id: 'cardio', name: 'Cardio', icon: 'footprints', points: 2, proof: 'live_photo', countsAsWorkout: true },
  { id: 'dieta', name: 'Dieta 100%', icon: 'utensils', points: 1, proof: 'photo_or_print', countsAsWorkout: false },
  { id: 'agua', name: 'Meta de Água', icon: 'droplet', points: 0.5, proof: 'photo_or_print', countsAsWorkout: false },
]

/** 2 → "2", 0.5 → "0,5" (padrão brasileiro) */
export function formatNumber(value: number): string {
  return value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })
}

/** "+2 pts", "+1 pt", "+0,5 pt" */
export function formatPoints(points: number): string {
  return `+${formatNumber(points)} ${points >= 2 ? 'pts' : 'pt'}`
}
