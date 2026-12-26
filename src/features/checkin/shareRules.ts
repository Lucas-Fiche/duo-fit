import { formatPoints } from '@/constants/activities'
import { formatLiters } from '@/constants/water'
import { getChallengeTiming } from '@/lib/challengeTiming'
import type { ChallengeView } from '@/lib/challengeView'
import { formatDateBR } from '@/lib/dates'
import { firstName } from '@/lib/names'
import { normalizeText } from '@/lib/text'
import type { Activity, CheckIn } from '@/types/domain'
import { choiceName, isActivityDone, isChoiceDone, scoresToday, summarizeMyDay, type CheckInChoice } from './selection'
import { getPartnerTogetherLock } from './togetherRules'

/** O outro desafio hoje: o que as regras abaixo precisam saber dele. */
export type OtherDay = {
  view: ChallengeView
  myCheckIns: CheckIn[]
  partnerCheckIns: CheckIn[]
  waterGoalMl: number
}

/** Motivo para nada poder ir ao outro desafio agora (null = está em andamento). */
export function getOtherClosedReason({ challenge }: ChallengeView): string | null {
  if (challenge.status === 'waiting') return 'Esse desafio ainda espera todo mundo entrar.'
  if (!getChallengeTiming(challenge).hasStarted) return `Esse desafio começa em ${formatDateBR(challenge.start_date)}.`
  return null
}

/** A mesma atividade no catálogo de lá: pela categoria ou, nas atividades antigas, pelo nome. */
function findSameActivity(activities: Activity[], activity: Activity): Activity | undefined {
  return activities.find((item) =>
    activity.category_key
      ? item.category_key === activity.category_key
      : !item.category_key && normalizeText(item.name) === normalizeText(activity.name),
  )
}

export type ShareOption =
  | { blockedReason: string; detail: null }
  | { blockedReason: null; detail: string; activityId: string; together: boolean }

type ShareInput = {
  choice: CheckInChoice
  /** "Treinamos juntos" neste check-in, e com quem. */
  together: boolean
  partnerId: string | null
  /** Esta atividade pede foto neste desafio (então vai haver uma para mandar). */
  asksPhoto: boolean
  waterMl: number
}

/**
 * Este check-in vale também no outro desafio? Espelha as validações do banco
 * (trigger check_ins_before_insert), para explicar antes em vez de recusar depois.
 */
export function getShareOption(day: OtherDay, input: ShareInput): ShareOption {
  const { challenge, partner, duel } = day.view
  const name = choiceName(input.choice)
  const blocked = (blockedReason: string): ShareOption => ({ blockedReason, detail: null })

  const closed = getOtherClosedReason(day.view)
  if (closed) return blocked(closed)

  const activity = findSameActivity(challenge.activities, input.choice.activity)
  if (!activity) return blocked(`${input.choice.activity.name} não faz parte do catálogo de lá.`)

  const choice: CheckInChoice = { activity, modality: input.choice.modality }
  const myDay = summarizeMyDay(day.myCheckIns, challenge.activities)
  if (isActivityDone(activity, myDay) || isChoiceDone(choice, myDay)) return blocked(`Você já registrou ${name} lá hoje.`)

  if (activity.is_water && input.waterMl < day.waterGoalMl) {
    return blocked(`Lá a sua meta de água é de ${formatLiters(day.waterGoalMl)}.`)
  }
  if (!activity.is_water && activity.proof !== 'none' && !input.asksPhoto) return blocked('Lá esta atividade pede foto.')

  // Treino em Casal só vale lá se o par for o mesmo (o banco também confere).
  const together = input.together && partner !== null && partner.user_id === input.partnerId
  const lock = getPartnerTogetherLock(day.partnerCheckIns, choice)
  if (lock && (lock === 'together') !== together) {
    const partnerName = partner ? firstName(partner.profile.display_name) : 'Seu parceiro'
    return blocked(`${partnerName} registrou ${name} como treino ${lock === 'solo' ? 'individual' : 'junto'} lá hoje.`)
  }

  const points = formatPoints(activity.points)
  const detail = scoresToday(choice, myDay)
    ? points
    : duel
      ? 'categoria já pontuada hoje'
      : `${points} para a Meta do Casal`
  return { blockedReason: null, detail, activityId: activity.id, together }
}
