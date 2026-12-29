import type { Enums, Tables } from '@/lib/database.types'

// Atalhos para os tipos do banco usados em todo o app.
export type Profile = Tables<'profiles'>
export type Challenge = Tables<'challenges'>
type ChallengeMember = Tables<'challenge_members'>
export type ChallengeReward = Tables<'challenge_rewards'>
export type Activity = Tables<'activities'>
export type CheckIn = Tables<'check_ins'>

/**
 * Cor de uma pessoa nas telas. No Duelo no Casal é a dela (coral ou turquesa);
 * no Duelo entre Casais, a do casal (que também pode ser azul).
 */
export type PartnerColor = Tables<'challenge_teams'>['color']
/** couple = Duelo no Casal (2 pessoas) · teams = Duelo entre Casais (4 pessoas). */
export type ChallengeMode = Challenge['mode']
/** Mascote como está no banco, com os aposentados (veja currentMascot, em constants/teams.ts). */
export type StoredMascot = Tables<'challenge_teams'>['mascot']
export type TeamMascot = Exclude<StoredMascot, 'onca-pintada' | 'ariranha' | 'lobo-guara'>
export type ProofType = Enums<'proof_type'>
export type RewardKind = Enums<'reward_kind'>

/** Membro do desafio já com o perfil carregado e a cor com que aparece nas telas. */
export type MemberWithProfile = Omit<ChallengeMember, 'color'> & { color: PartnerColor; profile: Profile }

/** Um dos casais do Duelo entre Casais. */
export type ChallengeTeam = {
  id: string
  name: string
  color: PartnerColor
  mascot: TeamMascot
  /** Na ordem em que entraram. */
  members: MemberWithProfile[]
  /** Código para completar o casal: só vem o do meu (a RLS esconde o do adversário). */
  inviteCode: string | null
  /** Este casal já disse "sim" para cancelar o desafio em andamento. */
  cancelRequested: boolean
}

/** Pessoas de um desafio; `teams` fica vazio no Duelo no Casal. */
export type ChallengePeople = { members: MemberWithProfile[]; teams: ChallengeTeam[] }

/** Nome, cor e mascote que o casal escolhe ao criar ou aceitar um Duelo entre Casais. */
export type TeamInput = { name: string; color: PartnerColor; mascot: TeamMascot }

/** Desafio atual com tudo que as telas precisam. */
export type ChallengeDetails = Challenge & ChallengePeople & {
  rewards: ChallengeReward[]
  activities: Activity[]
}

/** Card de recompensa (pré-definido ou criado pelo casal) no Setup. */
export type RewardOption = {
  id: string
  /** Código da imagem do prêmio (rewardArtOf): o emoji não aparece na tela. */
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

/** Linha do placar individual (RPC get_scoreboard). */
export type ScoreboardEntry = {
  userId: string
  /** Placar: só o 1º check-in de cada categoria por dia pontua. */
  points: number
  /** O que a pessoa somou para a Meta do Casal (todos os check-ins). */
  coopPoints: number
  currentStreak: number
  bestStreak: number
  cardsLeft: number
  trainedToday: boolean
  dayOffToday: boolean
}

/** Placar de um casal no Duelo entre Casais (RPC get_team_scoreboard). */
export type TeamScore = {
  teamId: string
  /** Soma dos dois, sem o bônus de Treino em Casal. */
  membersPoints: number
  togetherDays: number
  bonusPoints: number
  /** O que vale na disputa: soma dos dois + bônus. */
  totalPoints: number
  /** Dias em que os dois treinaram (desempate). */
  syncDays: number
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
  activity: Pick<Activity, 'name' | 'icon' | 'category_key' | 'is_water'> | null
  /** Litros de água, motivo do Day Off e o outro desafio em que foi publicado. null nos check-ins do casal adversário (a RLS esconde). */
  details: Pick<Tables<'check_in_details'>, 'water_ml' | 'day_off_reason' | 'twin_challenge_id'> | null
  reactions: Reaction[]
  photoUrl: string | null
}

/** Filtros do Feed (chips no topo). `casal` só existe no Duelo entre Casais; `meus`, `parceiro` e `juntos`, no Duelo no Casal. */
export type FeedFilter = 'todos' | 'treinos' | 'meus' | 'parceiro' | 'juntos' | 'casal'

/** Grid 2x2 da aba Evolução (RPC get_challenge_stats). */
export type ChallengeStats = {
  togetherWorkouts: number
  bestStreak: number
  favoriteActivity: string | null
  totalCheckIns: number
}

/** Dias com treino por semana e por pessoa (RPC get_weekly_consistency). */
export type WeeklyConsistency = { weekNumber: number; userId: string; activeDays: number }
