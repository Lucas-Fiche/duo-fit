import {
  ArrowLeftRight,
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
import { TugOfWarTeams } from '@/components/duel/TugOfWarTeams'
import { COUPLES_DUEL_ENABLED } from '@/lib/env'
import { K } from './SlideParts'

export type SlideAccent = 'coral' | 'teal' | 'tertiary'

/** Imagem com o tamanho real do arquivo (evita pulo de layout). */
type ImageArt = { src: string; width: number; height: number }

/** Ilustração do slide: uma imagem ou uma arte montada com peças do app. */
export type SlideArt = ImageArt | { node: ReactNode }

export type SlideRow = { icon: LucideIcon; content: ReactNode }

export type InfoSlide = { key: string; accent: SlideAccent; art: SlideArt; title: string; rows: SlideRow[] }

/** Arte do slide de instalação (montado à parte, conforme o aparelho). */
export const INSTALL_ART: ImageArt = { src: installUrl, width: 720, height: 572 }

/** As duas modalidades. Também é o aviso único para quem já tinha visto o tutorial (DuelsNews). */
export const DUELS_SLIDE: InfoSlide = {
  key: 'modalidades',
  accent: 'coral',
  art: { node: <TugOfWarTeams left="capivara" right="lobo-guara" longRope /> },
  title: 'Dois jeitos de competir',
  rows: [
    {
      icon: Heart,
      content: (
        <>
          <K>Duelo no Casal:</K> você contra seu par no placar, e os dois juntos na Meta Cooperativa.
        </>
      ),
    },
    {
      icon: Users,
      content: (
        <>
          <K>Duelo entre Casais:</K> vocês dois contra outro casal. Vence a maior soma.
        </>
      ),
    },
    {
      icon: ArrowLeftRight,
      content: (
        <>
          <K>Os dois ao mesmo tempo:</K> troque de desafio pelo botão no topo da tela.
        </>
      ),
    },
  ],
}

/**
 * Slides de apresentação (o de instalação é montado à parte, conforme o aparelho).
 * O que fala do Duelo entre Casais só entra quando o modo está liberado.
 */
export const INFO_SLIDES: InfoSlide[] = [
  ...(COUPLES_DUEL_ENABLED ? [DUELS_SLIDE] : []),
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
            <K>Meta Cooperativa:</K>{' '}
            {COUPLES_DUEL_ENABLED
              ? 'no Duelo no Casal, treinos extras no mesmo dia somam para o prêmio de vocês.'
              : 'treinos extras no mesmo dia continuam somando para o prêmio de vocês.'}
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
      COUPLES_DUEL_ENABLED
        ? {
            icon: ArrowLeftRight,
            content: (
              <>
                <K>Vale nos dois:</K> com dois desafios, o mesmo check-in pode contar em ambos.
              </>
            ),
          }
        : {
            icon: SlidersHorizontal,
            content: (
              <>
                <K>Do jeito de vocês:</K> escolham as categorias e os pontos ao criar o desafio.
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
            <K>Conquistas e Evolução:</K> até 12 medalhas no botão flutuante do Diário e gráficos semanais.
          </>
        ),
      },
    ],
  },
]
