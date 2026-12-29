import type { AchievementDefinition } from '@/constants/achievements'
import type { ShareCardContent } from './shareCardTypes'

/** Card de uma conquista: do casal, ou minha (as individuais que eu desbloqueei). */
export function achievementShareContent(definition: AchievementDefinition, myFirstName: string): ShareCardContent {
  const isCouple = definition.scope !== 'individual'
  return {
    kicker: isCouple ? 'Conquista do casal' : `Conquista de ${myFirstName}`,
    title: definition.name,
    subtitle: definition.phrase,
    art: { kind: 'medal', key: definition.key },
    fileName: `duofit-conquista-${definition.key.replaceAll('_', '-')}`,
  }
}

export function achievementShareText(definition: AchievementDefinition) {
  const verb = definition.scope !== 'individual' ? 'Desbloqueamos' : 'Desbloqueei'
  return `${verb} “${definition.name}” no DuoFit! 🏆`
}

/** Card da meta cooperativa batida (o marco do casal). */
export function coopShareContent(rewardTitle?: string): ShareCardContent {
  return {
    kicker: 'Meta cooperativa batida',
    title: 'Vocês conseguiram!',
    subtitle: rewardTitle ? `Prêmio do casal: ${rewardTitle}` : 'Meta batida a dois, treino a treino.',
    art: { kind: 'mascot' },
    fileName: 'duofit-meta-cooperativa',
  }
}
