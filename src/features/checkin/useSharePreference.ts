import { useState } from 'react'
import { shareCheckInKey } from '@/lib/accountStorage'
import { readStorage, writeStorage } from '@/lib/storage'

/** Chave "Vale também em…": começa ligada e lembra a última escolha neste aparelho. */
export function useSharePreference(userId: string) {
  const key = shareCheckInKey(userId)
  const [share, setShare] = useState(() => readStorage(key) !== '0')

  function change(next: boolean) {
    setShare(next)
    writeStorage(key, next ? '1' : '0')
  }

  return [share, change] as const
}
