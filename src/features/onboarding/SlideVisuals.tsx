import { Droplets, Utensils } from 'lucide-react'
import bookUrl from '@/assets/brand/achievements-book.webp'
import coupleBadgeUrl from '@/assets/brand/selo-treino-casal.webp'
import tugLeftUrl from '@/assets/brand/tug-left.webp'
import tugRightUrl from '@/assets/brand/tug-right.webp'
import vsGoldUrl from '@/assets/brand/vs-gold.webp'
import { LogoMark } from '@/components/brand/Logo'
import { WaterBottle } from '@/features/checkin/water/WaterBottle'
import { cn } from '@/lib/cn'

/** Moldura das ilustrações: mesma altura em todos os slides (o texto não pula). */
const FRAME = 'relative flex h-44 w-full items-center justify-center overflow-hidden rounded-3xl border-2 border-b-4'

/** Imagem fixa: largura/altura reais (sem pulo de layout), decodificada fora da thread principal. */
function Art({ src, width, height, className }: { src: string; width: number; height: number; className: string }) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      width={width}
      height={height}
      decoding="async"
      draggable={false}
      className={cn('object-contain select-none', className)}
    />
  )
}

/** Slide 1: as capivaras do cabo de guerra, uma de cada lado do VS dourado. */
export function DisputeVisual() {
  return (
    <div className={cn(FRAME, 'gap-1 border-stroke bg-linear-to-r from-primary-soft via-white to-secondary-soft')}>
      {/* Corda passando por trás das duas (puxam para fora). */}
      <span aria-hidden className="absolute inset-x-8 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-gold/60" />
      <Art src={tugLeftUrl} width={168} height={156} className="relative size-24" />
      <Art src={vsGoldUrl} width={192} height={145} className="relative z-10 size-20" />
      <Art src={tugRightUrl} width={168} height={155} className="relative size-24" />
    </div>
  )
}

/** Slide 2: garrafinhas de 500 ml (duas cheias) e o prato da Dieta. */
export function HabitsVisual() {
  return (
    <div className={cn(FRAME, 'gap-5 border-stroke bg-linear-to-br from-water-soft via-white to-tertiary-soft')}>
      <div className="flex flex-col items-center gap-2">
        <span className="flex size-11 items-center justify-center rounded-full bg-water-container text-water">
          <Droplets className="size-6" aria-hidden />
        </span>
        <div className="flex h-16 gap-1">
          {[true, true, false, false].map((filled, index) => (
            <span key={index} className="w-8">
              <WaterBottle filled={filled} bonus={false} />
            </span>
          ))}
        </div>
      </div>
      <span aria-hidden className="h-20 w-0.5 rounded-full bg-stroke" />
      <div className="flex flex-col items-center gap-2">
        <span className="flex size-16 items-center justify-center rounded-2xl border-2 border-b-4 border-tertiary-line bg-white text-tertiary">
          <Utensils className="size-8" aria-hidden />
        </span>
        <span className="font-display text-label-lg font-extrabold text-tertiary">100%</span>
      </div>
    </div>
  )
}

/** Slide 3: o selo "Treino em Casal" do Feed e o Livro de Conquistas. */
export function CoupleVisual() {
  return (
    <div
      className={cn(FRAME, 'border-tertiary-line bg-linear-to-br from-tertiary-soft via-white to-tertiary-container')}
    >
      <Art src={coupleBadgeUrl} width={348} height={318} className="h-36 w-auto rotate-[3deg] drop-shadow-md" />
      <span className="absolute right-6 bottom-4 flex size-14 items-center justify-center rounded-2xl border-2 border-b-4 border-tertiary-line bg-white">
        <Art src={bookUrl} width={144} height={144} className="size-10" />
      </span>
    </div>
  )
}

/** Slide de instalação: o ícone do app num "quadradinho" de tela inicial. */
export function InstallVisual() {
  return (
    <div className="flex justify-center">
      <span className="flex size-28 items-center justify-center rounded-[32px] border-2 border-b-4 border-coral-line bg-white">
        <LogoMark size="lg" />
      </span>
    </div>
  )
}
