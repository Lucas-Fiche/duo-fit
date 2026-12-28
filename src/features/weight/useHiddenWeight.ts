import { useCallback, useEffect, useState } from 'react'
import { HIDDEN_WEIGHT_KEY } from '@/lib/accountStorage'
import { readStorage, writeStorage } from '@/lib/storage'

/** Preferência "esconder peso" (botão de olho), lembrada neste aparelho. */
export function useHiddenWeight() {
  const [hidden, setHidden] = useState(() => readStorage(HIDDEN_WEIGHT_KEY) === '1')

  useEffect(() => writeStorage(HIDDEN_WEIGHT_KEY, hidden ? '1' : '0'), [hidden])

  // Função estável: o gráfico de peso (memo) não redesenha à toa.
  const toggle = useCallback(() => setHidden((current) => !current), [])

  return [hidden, toggle] as const
}
