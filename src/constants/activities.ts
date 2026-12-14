import {
  Activity,
  Basketball,
  BicepsFlexed,
  Bike,
  Brain,
  Droplet,
  Dumbbell,
  Flower2,
  Footprints,
  Goal,
  HandFist,
  HeartPulse,
  House,
  Moon,
  Mountain,
  MountainSnow,
  Music,
  PersonArmsSpread,
  PersonCycling,
  PersonRunning,
  PersonStanding,
  PersonSwimming,
  PersonWalking,
  Salad,
  TennisBall,
  TreePalm,
  Utensils,
  Volleyball,
  Waves,
  Weight,
  WineOff,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import type { ActivityDraft, ProofType } from '@/types/domain'

/** Máximo de atividades por desafio (a tela de Novo Check-in fica longa demais acima disso). */
export const MAX_ACTIVITIES = 12

/**
 * Ícones disponíveis para as atividades. O banco guarda só a chave
 * (ex.: "dumbbell") e o front resolve o componente aqui. Nunca remova uma
 * chave: desafios antigos continuam usando as que já gravaram.
 * O rótulo é o nome lido pelo leitor de tela no seletor de ícones.
 */
export const ACTIVITY_ICON_LIST: { key: string; label: string; Icon: LucideIcon }[] = [
  { key: 'dumbbell', label: 'Halter', Icon: Dumbbell },
  { key: 'weight', label: 'Kettlebell', Icon: Weight },
  { key: 'biceps-flexed', label: 'Bíceps', Icon: BicepsFlexed },
  { key: 'zap', label: 'Raio', Icon: Zap },
  { key: 'house', label: 'Casa', Icon: House },
  { key: 'footprints', label: 'Pegadas', Icon: Footprints },
  { key: 'person-running', label: 'Corrida', Icon: PersonRunning },
  { key: 'person-walking', label: 'Caminhada', Icon: PersonWalking },
  { key: 'bike', label: 'Bicicleta', Icon: Bike },
  { key: 'person-cycling', label: 'Ciclista', Icon: PersonCycling },
  { key: 'person-swimming', label: 'Natação', Icon: PersonSwimming },
  { key: 'waves', label: 'Ondas', Icon: Waves },
  { key: 'activity', label: 'Pulso', Icon: Activity },
  { key: 'heart-pulse', label: 'Coração', Icon: HeartPulse },
  { key: 'mountain', label: 'Montanha', Icon: Mountain },
  { key: 'mountain-snow', label: 'Montanha com neve', Icon: MountainSnow },
  { key: 'tree-palm', label: 'Coqueiro', Icon: TreePalm },
  { key: 'tennis-ball', label: 'Bola de tênis', Icon: TennisBall },
  { key: 'goal', label: 'Gol', Icon: Goal },
  { key: 'volleyball', label: 'Bola de vôlei', Icon: Volleyball },
  { key: 'basketball', label: 'Bola de basquete', Icon: Basketball },
  { key: 'hand-fist', label: 'Punho', Icon: HandFist },
  { key: 'music', label: 'Música', Icon: Music },
  { key: 'person-standing', label: 'Pessoa em pé', Icon: PersonStanding },
  { key: 'flower-2', label: 'Flor', Icon: Flower2 },
  { key: 'person-arms-spread', label: 'Braços abertos', Icon: PersonArmsSpread },
  { key: 'utensils', label: 'Talheres', Icon: Utensils },
  { key: 'salad', label: 'Salada', Icon: Salad },
  { key: 'droplet', label: 'Gota', Icon: Droplet },
  { key: 'moon', label: 'Lua', Icon: Moon },
  { key: 'wine-off', label: 'Sem álcool', Icon: WineOff },
  { key: 'brain', label: 'Mente', Icon: Brain },
]

export const ACTIVITY_ICONS: Record<string, LucideIcon> = Object.fromEntries(
  ACTIVITY_ICON_LIST.map(({ key, Icon }) => [key, Icon]),
)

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
