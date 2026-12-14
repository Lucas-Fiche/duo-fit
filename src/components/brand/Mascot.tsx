import cancelUrl from '@/assets/mascots/cancel.webp'
import dayOffUrl from '@/assets/mascots/day-off.webp'
import editProfileUrl from '@/assets/mascots/edit-profile.webp'
import goalReachedUrl from '@/assets/mascots/goal-reached.webp'
import historyUrl from '@/assets/mascots/history.webp'
import nudgeUrl from '@/assets/mascots/nudge.webp'
import trainingUrl from '@/assets/mascots/training.webp'
import waitingUrl from '@/assets/mascots/waiting.webp'
import { cn } from '@/lib/cn'

/**
 * A dupla de capivaras do DuoFit (coral com bandana roxa, turquesa com
 * bandana coral). As imagens são WebP de 400px de largura, cortadas sem a
 * borda transparente: nítidas até w-48 em tela retina e leves (~25 KB).
 * Para trocar uma pose, basta substituir o arquivo em src/assets/mascots.
 */
const POSES = {
  /** Turquesa sentada no banco, olhando o relógio, com a plaquinha "Cadê você?". */
  waiting: { src: waitingUrl, width: 400, height: 392 },
  /** Coral com megafone + turquesa com bandeirinha de coração. */
  nudge: { src: nudgeUrl, width: 400, height: 255 },
  /** Coral deitada no tapete, de óculos escuros e água de coco. */
  'day-off': { src: dayOffUrl, width: 400, height: 277 },
  /** A dupla comemorando com troféu e coração roxo. */
  'goal-reached': { src: goalReachedUrl, width: 400, height: 332 },
  /** A dupla de "toca aqui", com halteres e coração roxo. */
  training: { src: trainingUrl, width: 400, height: 322 },
  /** A dupla pensativa no banco, com a mala de treino e o coração partido ("Tem certeza?"). */
  cancel: { src: cancelUrl, width: 400, height: 361 },
  /** Coral se arrumando no espelho + turquesa com fita métrica, lápis e card de perfil. */
  'edit-profile': { src: editProfileUrl, width: 400, height: 316 },
  /** A dupla folheando o álbum de memórias, com troféu e medalhas ao fundo. */
  history: { src: historyUrl, width: 400, height: 354 },
} as const

export type MascotPose = keyof typeof POSES

type MascotProps = {
  pose: MascotPose
  /** Largura (ex.: 'w-40'); a altura segue a proporção da imagem. */
  className?: string
  /** Abaixo da dobra? Deixa o navegador baixar só quando estiver perto. */
  lazy?: boolean
}

/**
 * Ilustração decorativa: o texto ao lado sempre diz o mesmo, então o leitor
 * de tela ignora a imagem (alt vazio).
 */
export function Mascot({ pose, className, lazy = false }: MascotProps) {
  const { src, width, height } = POSES[pose]
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      width={width}
      height={height}
      loading={lazy ? 'lazy' : 'eager'}
      decoding="async"
      draggable={false}
      className={cn('h-auto shrink-0 select-none', className)}
    />
  )
}
