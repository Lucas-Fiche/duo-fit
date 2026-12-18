import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Copia um texto e liga `copied` por alguns segundos (para trocar o ícone
 * por um ✓ e o rótulo por "Copiado!"). O timer é cancelado se o componente
 * sair da tela antes, e cliques seguidos reiniciam a contagem.
 * `copy` devolve false quando o navegador nega a área de transferência.
 */
export function useCopyFeedback(durationMs = 2000) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text)
      } catch {
        return false
      }
      clearTimeout(timer.current)
      setCopied(true)
      timer.current = setTimeout(() => setCopied(false), durationMs)
      return true
    },
    [durationMs],
  )

  return { copied, copy }
}
