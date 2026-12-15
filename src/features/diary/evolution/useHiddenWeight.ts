import { useCallback, useState } from 'react'

const STORAGE_KEY = 'duofit:ocultar-peso'

/** Preferência "esconder peso" (botão de olho), lembrada neste aparelho. */
export function useHiddenWeight() {
  const [hidden, setHidden] = useState(() => localStorage.getItem(STORAGE_KEY) === '1')

  // Função estável: o gráfico de peso (memo) não redesenha à toa.
  const toggle = useCallback(() => {
    setHidden((current) => {
      const next = !current
      localStorage.setItem(STORAGE_KEY, next ? '1' : '0')
      return next
    })
  }, [])

  return [hidden, toggle] as const
}
