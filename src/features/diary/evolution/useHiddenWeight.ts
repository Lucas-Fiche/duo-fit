import { useCallback, useState } from 'react'
import { HIDDEN_WEIGHT_KEY } from '@/lib/accountStorage'

/** Preferência "esconder peso" (botão de olho), lembrada neste aparelho. */
export function useHiddenWeight() {
  const [hidden, setHidden] = useState(() => localStorage.getItem(HIDDEN_WEIGHT_KEY) === '1')

  // Função estável: o gráfico de peso (memo) não redesenha à toa.
  const toggle = useCallback(() => {
    setHidden((current) => {
      const next = !current
      localStorage.setItem(HIDDEN_WEIGHT_KEY, next ? '1' : '0')
      return next
    })
  }, [])

  return [hidden, toggle] as const
}
