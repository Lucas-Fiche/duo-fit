import { useEffect, useState } from 'react'

export type ViewportBox = {
  /** Distância do topo da área visível até o topo da página (o iOS rola a página ao abrir o teclado). */
  top: number
  /** Altura da área visível: encolhe quando o teclado do celular abre. */
  height: number
  /** O teclado está aberto (a área visível ficou bem menor que a janela). */
  keyboardOpen: boolean
}

function readViewport(): ViewportBox {
  const vv = window.visualViewport
  if (!vv) return { top: 0, height: window.innerHeight, keyboardOpen: false }
  return { top: vv.offsetTop, height: vv.height, keyboardOpen: window.innerHeight - vv.height > 120 }
}

/**
 * Acompanha a área visível da tela (visualViewport). No celular, o teclado
 * não encolhe a página: só a área visível. Um modal preso a ela fica sempre
 * à vista, acima do teclado, em vez de "flutuar" atrás dele.
 */
export function useVisualViewport(enabled: boolean): ViewportBox {
  const [box, setBox] = useState(readViewport)

  useEffect(() => {
    const vv = window.visualViewport
    if (!enabled || !vv) return
    let frame = 0
    // Um ajuste por quadro: o iOS dispara vários eventos enquanto o teclado anima.
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setBox(readViewport()))
    }
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    update()
    return () => {
      cancelAnimationFrame(frame)
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
    }
  }, [enabled])

  return box
}
