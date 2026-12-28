import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export type SlideAccent = 'coral' | 'teal' | 'tertiary'

/** Imagem com o tamanho real do arquivo (evita pulo de layout). */
export type ImageArt = { src: string; width: number; height: number }

/** Ilustração do slide: uma imagem ou uma arte montada com peças do app. */
export type SlideArt = ImageArt | { node: ReactNode }

export type SlideRow = { icon: LucideIcon; content: ReactNode }

export type InfoSlide = { key: string; accent: SlideAccent; art: SlideArt; title: string; rows: SlideRow[] }
