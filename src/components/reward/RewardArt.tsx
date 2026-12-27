import cafeUrl from '@/assets/rewards/cafe.webp'
import cinemaUrl from '@/assets/rewards/cinema.webp'
import cozinhaUrl from '@/assets/rewards/cozinha.webp'
import drinksUrl from '@/assets/rewards/drinks.webp'
import jantarUrl from '@/assets/rewards/jantar.webp'
import massagemUrl from '@/assets/rewards/massagem.webp'
import pizzaUrl from '@/assets/rewards/pizza.webp'
import presenteUrl from '@/assets/rewards/presente.webp'
import sorveteUrl from '@/assets/rewards/sorvete.webp'
import sushiUrl from '@/assets/rewards/sushi.webp'
import viagemUrl from '@/assets/rewards/viagem.webp'
import { rewardArtOf, type RewardArtKey } from '@/constants/rewards'
import { cn } from '@/lib/cn'

const IMAGES: Record<RewardArtKey, string> = {
  cafe: cafeUrl,
  cinema: cinemaUrl,
  cozinha: cozinhaUrl,
  drinks: drinksUrl,
  jantar: jantarUrl,
  massagem: massagemUrl,
  pizza: pizzaUrl,
  presente: presenteUrl,
  sorvete: sorveteUrl,
  sushi: sushiUrl,
  viagem: viagemUrl,
}

type Props = {
  /** O emoji guardado no prêmio: escolhe a imagem. */
  emoji: string
  /** Tamanho (ex.: 'size-16'). As imagens são quadradas. */
  className: string
}

/** Imagem 3D do prêmio. Decorativa: o nome do prêmio vem sempre em texto ao lado. */
export function RewardArt({ emoji, className }: Props) {
  return (
    <img
      src={IMAGES[rewardArtOf(emoji)]}
      alt=""
      aria-hidden
      width={224}
      height={224}
      decoding="async"
      draggable={false}
      className={cn('shrink-0 object-contain select-none', className)}
    />
  )
}
