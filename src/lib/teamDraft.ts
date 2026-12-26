import { TEAM_COLORS, TEAM_MASCOT_KEYS } from '@/constants/teams'
import type { TeamInput } from '@/types/domain'

/** Casal em branco, já com a primeira cor e o primeiro mascote livres marcados. */
export function newTeamDraft(taken?: Pick<TeamInput, 'color' | 'mascot'>): TeamInput {
  return {
    name: '',
    color: (TEAM_COLORS.find((color) => color.value !== taken?.color) ?? TEAM_COLORS[0]).value,
    mascot: TEAM_MASCOT_KEYS.find((mascot) => mascot !== taken?.mascot) ?? TEAM_MASCOT_KEYS[0],
  }
}

export function teamNameError(name: string): string | undefined {
  return name.trim() ? undefined : 'Dê um nome ao casal.'
}
