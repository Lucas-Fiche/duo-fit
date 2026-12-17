import type { Enums, Tables } from '@/lib/database.types'

// Atalhos para os tipos do banco usados em todo o app.
export type Profile = Tables<'profiles'>
export type Challenge = Tables<'challenges'>
export type ChallengeMember = Tables<'challenge_members'>
export type ChallengeReward = Tables<'challenge_rewards'>
export type Activity = Tables<'activities'>
export type CheckIn = Tables<'check_ins'>

export type PartnerColor = Enums<'partner_color'>
export type ProofType = Enums<'proof_type'>
export type RewardKind = Enums<'reward_kind'>

/** Membro do desafio já com o perfil carregado. */
export type MemberWithProfile = ChallengeMember & { profile: Profile }

/** Desafio atual com tudo que as telas precisam. */
export type ChallengeDetails = Challenge & {
  members: MemberWithProfile[]
  rewards: ChallengeReward[]
  activities: Activity[]
}

/** Card de recompensa (pré-definido ou criado pelo casal) no Setup. */
export type RewardOption = {
  id: string
  emoji: string
  title: string
  isCustom: boolean
}

/** Categoria ou hábito ligado no Setup, pronto para ir ao banco (create_challenge). */
export type ActivityDraft = {
  /** forca | cardio | esportes | corpo-mente | agua | dieta */
  categoryKey: string
  name: string
  icon: string
  points: number
  proof: ProofType
  countsAsWorkout: boolean
}

export type Nudge = Tables<'nudges'>

/** Linha do placar X1 (RPC get_scoreboard). */
export type ScoreboardEntry = {
  userId: string
  color: PartnerColor
  /** Placar X1: só o 1º check-in de cada categoria por dia pontua. */
  points: number
  /** O que a pessoa somou para a Meta do Casal (todos os check-ins). */
  coopPoints: number
  currentStreak: number
  bestStreak: number
  cardsLeft: number
  trainedToday: boolean
  dayOffToday: boolean
}

/** Meta cooperativa (RPC get_coop_progress). */
export type CoopProgress = {
  membersPoints: number
  togetherDays: number
  bonusPoints: number
  totalPoints: number
  goalPoints: number
}

export type Reaction = Tables<'reactions'>
export type WeightLog = Tables<'weight_logs'>

/** Item do Feed: check-in + atividade + reações + URL temporária da foto. */
export type FeedItem = CheckIn & {
  activity: Pick<Activity, 'name' | 'icon' | 'points' | 'category_key'> | null
  reactions: Reaction[]
  photoUrl: string | null
}

/** Filtros do Feed (chips no topo). */
export type FeedFilter = 'todos' | 'meus' | 'parceiro' | 'juntos'

/** Grid 2x2 da aba Evolução (RPC get_challenge_stats). */
export type ChallengeStats = {
  togetherWorkouts: number
  bestStreak: number
  favoriteActivity: string | null
  totalCheckIns: number
}

/** Dias com treino por semana e por pessoa (RPC get_weekly_consistency). */
export type WeeklyConsistency = { weekNumber: number; userId: string; activeDays: number }
