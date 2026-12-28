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
import type { ProofType } from '@/types/domain'

/**
 * Ícones disponíveis para as atividades. O banco guarda só a chave
 * (ex.: "dumbbell") e o front resolve o componente aqui. Nunca remova uma
 * chave: desafios antigos continuam usando as que já gravaram.
 */
const ACTIVITY_ICONS: Record<string, LucideIcon> = {
  dumbbell: Dumbbell,
  weight: Weight,
  'biceps-flexed': BicepsFlexed,
  zap: Zap,
  house: House,
  footprints: Footprints,
  'person-running': PersonRunning,
  'person-walking': PersonWalking,
  bike: Bike,
  'person-cycling': PersonCycling,
  'person-swimming': PersonSwimming,
  waves: Waves,
  activity: Activity,
  'heart-pulse': HeartPulse,
  mountain: Mountain,
  'mountain-snow': MountainSnow,
  'tree-palm': TreePalm,
  'tennis-ball': TennisBall,
  goal: Goal,
  volleyball: Volleyball,
  basketball: Basketball,
  'hand-fist': HandFist,
  music: Music,
  'person-standing': PersonStanding,
  'flower-2': Flower2,
  'person-arms-spread': PersonArmsSpread,
  utensils: Utensils,
  salad: Salad,
  droplet: Droplet,
  moon: Moon,
  'wine-off': WineOff,
  brain: Brain,
}

export function getActivityIcon(key: string): LucideIcon {
  return ACTIVITY_ICONS[key] ?? Dumbbell
}

export const PROOF_LABELS: Record<ProofType, string> = {
  live_photo: 'Foto na hora',
  photo_or_print: 'Foto/Print',
  none: 'Sem foto',
}
