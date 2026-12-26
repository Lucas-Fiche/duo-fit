import { useEffect, useState } from 'react'
import { waterDraftKey } from '@/lib/accountStorage'

type StoredDraft = { date: string; ml: number }

/** Lê o rascunho salvo; de outro dia (ou corrompido) vale 0. */
function readDraft(key: string, today: string): number {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return 0
    const draft = JSON.parse(raw) as Partial<StoredDraft>
    return draft.date === today && typeof draft.ml === 'number' && draft.ml >= 0 ? draft.ml : 0
  } catch {
    return 0
  }
}

/** Apaga o rascunho do dia (depois de publicar). */
export function clearWaterDraft(challengeId: string, userId: string) {
  try {
    localStorage.removeItem(waterDraftKey(challengeId, userId))
  } catch {
    // Sem localStorage: não havia rascunho.
  }
}

/**
 * Garrafinhas bebidas hoje, salvas no celular: dá para marcar ao longo do
 * dia, fechar o app e voltar depois. Quando o dia vira, recomeça do zero.
 */
export function useWaterDraft(challengeId: string, userId: string, today: string) {
  const key = waterDraftKey(challengeId, userId)
  const [draft, setDraft] = useState<StoredDraft>(() => ({ date: today, ml: readDraft(key, today) }))

  // Virou o dia com a tela aberta: ajusta durante o render (sem efeito).
  let current = draft
  if (draft.date !== today) {
    current = { date: today, ml: readDraft(key, today) }
    setDraft(current)
  }

  // Só escreve no localStorage (nenhum setState aqui).
  useEffect(() => {
    try {
      if (current.ml > 0) localStorage.setItem(key, JSON.stringify(current))
      else localStorage.removeItem(key)
    } catch {
      // Modo privado / sem espaço: segue sem salvar o rascunho.
    }
  }, [key, current])

  const setMl = (ml: number) => setDraft({ date: today, ml })
  /** Depois do check-in publicado: limpa o rascunho do dia. */
  const clear = () => {
    setDraft({ date: today, ml: 0 })
    clearWaterDraft(challengeId, userId)
  }

  return { ml: current.ml, setMl, clear }
}
