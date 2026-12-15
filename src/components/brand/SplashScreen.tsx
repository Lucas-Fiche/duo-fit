import { useEffect, useState } from 'react'
import { Logo } from './Logo'
import { Mascot } from './Mascot'

/** Frases que se revezam embaixo da dupla enquanto o app carrega. */
const PHRASES = [
  'Preparando os halteres...',
  'Enchendo a garrafinha...',
  'Aquecendo o placar...',
  'Chamando a dupla...',
]
const PHRASE_MS = 1600

/**
 * Tela de carregamento do DuoFit (sessão, desafio, telas sob demanda).
 * A dupla flutua de leve e as frases se revezam. Ela só aparece depois de
 * ~150 ms (classe splash-in): quando o carregamento é rápido, nada pisca.
 */
export function SplashScreen() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setIndex((current) => (current + 1) % PHRASES.length), PHRASE_MS)
    return () => clearInterval(timer)
  }, [])

  return (
    <div
      role="status"
      aria-label="Carregando o DuoFit"
      className="splash-in flex min-h-dvh flex-col items-center justify-center gap-5 bg-surface px-6"
    >
      <Mascot pose="training" className="splash-float w-44" />
      <Logo />
      {/* key: cada frase nova entra com um fade curto. */}
      <p
        key={index}
        aria-hidden
        className="splash-phrase font-display text-title-md tracking-tight text-on-surface-variant"
      >
        {PHRASES[index]}
      </p>
    </div>
  )
}
