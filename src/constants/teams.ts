import tugCapivaraUrl from '@/assets/mascots/tug-team-capivara.webp'
import tugLoboGuaraUrl from '@/assets/mascots/tug-team-lobo-guara.webp'
import type { PartnerColor, TeamMascot } from '@/types/domain'

/** Limite do banco (challenge_teams.name). */
export const TEAM_NAME_MAX = 30

/** Cores de casal, na ordem em que aparecem para escolher. As três foram validadas juntas para daltonismo. */
export const TEAM_COLORS: { value: PartnerColor; label: string }[] = [
  { value: 'coral', label: 'Coral' },
  { value: 'teal', label: 'Turquesa' },
  { value: 'blue', label: 'Azul' },
]

type MascotArt = {
  label: string
  /** A dupla puxando a corda, já cortada sem sobra (a corda vai até a borda de dentro). */
  image: string
  /** Lado em que a dupla foi desenhada: do outro lado, a imagem é espelhada. */
  naturalSide: 'left' | 'right'
}

export const TEAM_MASCOTS: Record<TeamMascot, MascotArt> = {
  capivara: { label: 'Capivaras', image: tugCapivaraUrl, naturalSide: 'left' },
  'lobo-guara': { label: 'Lobos-guará', image: tugLoboGuaraUrl, naturalSide: 'right' },
}

/** Tamanho dos arquivos: os dois têm o mesmo quadro, com a corda e os pés na mesma altura. */
export const TEAM_ART_SIZE = { width: 400, height: 331 }

export const TEAM_MASCOT_KEYS = Object.keys(TEAM_MASCOTS) as TeamMascot[]
