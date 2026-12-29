import tugAraraUrl from '@/assets/mascots/tug-team-arara-caninde.webp'
import tugCapivaraUrl from '@/assets/mascots/tug-team-capivara.webp'
import tugTucanoUrl from '@/assets/mascots/tug-team-tucano.webp'
import tugVeadoUrl from '@/assets/mascots/tug-team-veado-campeiro.webp'
import type { PartnerColor, StoredMascot, TeamMascot } from '@/types/domain'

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
  /** A dupla puxando para a esquerda, sem a corda que sai da mão (quem desenha é o TugRope). */
  image: string
}

/** Na ordem em que aparecem para escolher. Mascote novo exige migration (CHECK em challenge_teams.mascot). */
export const TEAM_MASCOTS: Record<TeamMascot, MascotArt> = {
  capivara: { label: 'Capivaras', image: tugCapivaraUrl },
  'arara-caninde': { label: 'Araras-canindé', image: tugAraraUrl },
  tucano: { label: 'Tucanos', image: tugTucanoUrl },
  'veado-campeiro': { label: 'Veados-campeiros', image: tugVeadoUrl },
}

/** Mascotes aposentados que ainda estão no banco → quem aparece no lugar (um para cada, para nunca repetir no duelo). */
const LEGACY_MASCOTS: Record<Exclude<StoredMascot, TeamMascot>, TeamMascot> = {
  'onca-pintada': 'arara-caninde',
  ariranha: 'tucano',
  'lobo-guara': 'veado-campeiro',
}

/** Mascote do banco → o que o app mostra. */
export function currentMascot(stored: StoredMascot): TeamMascot {
  return stored in LEGACY_MASCOTS ? LEGACY_MASCOTS[stored as keyof typeof LEGACY_MASCOTS] : (stored as TeamMascot)
}

/** Tamanho dos arquivos: todos têm o mesmo quadro, com a corda centrada na mesma altura (52%). */
export const TEAM_ART_SIZE = { width: 400, height: 331 }

export const TEAM_MASCOT_KEYS = Object.keys(TEAM_MASCOTS) as TeamMascot[]
