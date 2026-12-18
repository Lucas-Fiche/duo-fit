import { useEffect } from 'react'

/**
 * Trava a rolagem da página de trás enquanto um modal está aberto (no
 * iPhone, arrastar até o fim rolava a tela por baixo). Devolve o estilo
 * anterior ao desmontar.
 */
export function useBodyScrollLock() {
  useEffect(() => {
    const root = document.documentElement
    const previous = [root.style.overflow, document.body.style.overflow]
    root.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous[0]
      document.body.style.overflow = previous[1]
    }
  }, [])
}
