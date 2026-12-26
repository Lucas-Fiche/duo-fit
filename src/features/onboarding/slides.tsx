import {
  Award,
  Camera,
  Droplets,
  Flame,
  Heart,
  Lock,
  PlusCircle,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Users,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import checkinUrl from '@/assets/onboarding/onboarding-checkin.webp'
import competeUrl from '@/assets/onboarding/onboarding-compete.webp'
import habitsUrl from '@/assets/onboarding/onboarding-habits.webp'
import installUrl from '@/assets/onboarding/onboarding-install.webp'
import socialUrl from '@/assets/onboarding/onboarding-social.webp'
import { K } from './SlideParts'

export type SlideAccent = 'coral' | 'teal' | 'tertiary'

/** Ilustração do slide, com o tamanho real do arquivo (evita pulo de layout). */
export type SlideArt = { src: string; width: number; height: number }

export type SlideRow = { icon: LucideIcon; content: ReactNode }

export type InfoSlide = { key: string; accent: SlideAccent; art: SlideArt; title: string; rows: SlideRow[] }

/** Arte do slide de instalação (montado à parte, conforme o aparelho). */
export const INSTALL_ART: SlideArt = { src: installUrl, width: 720, height: 572 }

/** Os 4 slides de apresentação (o de instalação é montado à parte, conforme o aparelho). */
export const INFO_SLIDES: InfoSlide[] = [
  {
    key: 'disputa',
    accent: 'coral',
    art: { src: competeUrl, width: 720, height: 357 },
    title: 'Dispute ponto a ponto. Vença em dupla.',
    rows: [
      {
        icon: Trophy,
        content: (
          <>
            <K>Modo competitivo:</K> cada categoria pontua 1x por dia no placar individual.
          </>
        ),
      },
      {
        icon: Users,
        content: (
          <>
            <K>Meta Cooperativa:</K> treinos extras no mesmo dia continuam somando para o prêmio de vocês.
          </>
        ),
      },
      {
        icon: Flame,
        content: (
          <>
            <K>Sequência diária:</K> mantenha o ritmo todo dia para não perder sua chama (
            <span className="font-bold whitespace-nowrap text-coral">7d</span>).
          </>
        ),
      },
    ],
  },
  {
    key: 'checkin',
    accent: 'coral',
    art: { src: checkinUrl, width: 720, height: 604 },
    title: 'Check-in rápido para qualquer treino',
    rows: [
      {
        icon: PlusCircle,
        content: (
          <>
            <K>Botão +:</K> registre direto pelas <K>mais frequentes</K> ou escolha uma categoria.
          </>
        ),
      },
      {
        icon: Camera,
        content: (
          <>
            <K>Foto na hora:</K> treinos pedem foto real tirada na câmera para entrar no Diário.
          </>
        ),
      },
      {
        icon: SlidersHorizontal,
        content: (
          <>
            <K>Tudo flexível:</K> ative categorias, mude pontos e hábitos nas <K>Regras</K>.
          </>
        ),
      },
    ],
  },
  {
    key: 'habitos',
    accent: 'teal',
    art: { src: habitsUrl, width: 720, height: 531 },
    title: 'Água e Dieta no ritmo do dia',
    rows: [
      {
        icon: Droplets,
        content: (
          <>
            <K>Meta de Água:</K> marque garrafinhas de 500 ml sem foto; pontua ao bater 100%.
          </>
        ),
      },
      {
        icon: Lock,
        content: (
          <>
            <K>Peso privado:</K> sua meta é calculada só para você e pode ser editada no <K>Perfil</K>.
          </>
        ),
      },
      {
        icon: Utensils,
        content: (
          <>
            <K>Dieta 100%:</K> hábito opcional registrado com foto ou print da refeição.
          </>
        ),
      },
    ],
  },
  {
    key: 'social',
    accent: 'tertiary',
    art: { src: socialUrl, width: 720, height: 593 },
    title: 'Evoluam juntos e ganhem medalhas',
    rows: [
      {
        icon: Heart,
        content: (
          <>
            <K>Treino em Casal:</K> ganha selo especial no feed e pontos de bônus para o casal.
          </>
        ),
      },
      {
        icon: Sparkles,
        content: (
          <>
            <K>Diário e incentivo:</K> reaja aos treinos e cutuque quem ainda não foi hoje.
          </>
        ),
      },
      {
        icon: Award,
        content: (
          <>
            <K>Conquistas e Evolução:</K> 12 medalhas no botão flutuante do Diário e gráficos semanais.
          </>
        ),
      },
    ],
  },
]
