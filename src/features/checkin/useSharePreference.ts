import { useState } from 'react'
import { shareCheckInKey } from '@/lib/accountStorage'

/** Chave "Vale também em…": começa ligada e lembra a última escolha neste aparelho. */
export function useSharePreference(userId: string) {
  const key = shareCheckInKey(userId)
  const [share, setShare] = useState(() => {
    try {
      return localStorage.getItem(key) !== '0'
    } catch {
      return true
    }
  })

  function change(next: boolean) {
    setShare(next)
    try {
      localStorage.setItem(key, next ? '1' : '0')
    } catch {
      // Sem localStorage: a escolha vale só para este check-in.
    }
  }

  return [share, change] as const
}
