import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister'
import { removeOldestQuery, type PersistQueryClientOptions } from '@tanstack/react-query-persist-client'

/**
 * Cache do React Query guardado no aparelho (localStorage).
 *
 * A partir do 2º acesso, Home, Diário, Evolução e Perfil abrem na hora com
 * os últimos dados (stale-while-revalidate): a tela aparece com o que estava
 * guardado e o React Query busca a versão nova no Supabase em segundo plano,
 * trocando os números sem piscar. Ao sair da conta, tudo é apagado.
 */

/** Por quanto tempo o que foi guardado ainda vale para abrir o app (24 h). */
export const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000

const STORAGE_KEY = 'duofit:cache'

/**
 * Fora do cache salvo: respostas de passagem (convites), links temporários
 * das fotos de perfil (venceriam antes do cache) e o "tutorial visto" (um
 * false guardado faria o tutorial piscar antes de o banco responder; o
 * registro local em onboardingStorage já deixa a abertura instantânea).
 */
const NOT_PERSISTED = new Set(['invite-preview', 'invite-status', 'avatar-url', 'onboarding'])

/** localStorage pode estar bloqueado (Safari em modo privado antigo): sem ele, o app só não guarda. */
function getStorage(): Storage | undefined {
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

const persister = createSyncStoragePersister({
  storage: getStorage(),
  key: STORAGE_KEY,
  // Junta várias mudanças seguidas numa gravação só.
  throttleTime: 1000,
  // Sem espaço no aparelho: descarta as consultas mais antigas e tenta de novo.
  retry: removeOldestQuery,
})

export const persistOptions: Omit<PersistQueryClientOptions, 'queryClient'> = {
  persister,
  maxAge: CACHE_MAX_AGE_MS,
  // Cada versão publicada começa com o cache limpo: o formato dos dados pode ter mudado.
  buster: __BUILD_ID__,
  dehydrateOptions: {
    shouldDehydrateQuery: (query) => query.state.status === 'success' && !NOT_PERSISTED.has(String(query.queryKey[0])),
  },
}

/** Apaga o cache guardado no aparelho (ao sair da conta: nada fica para a próxima pessoa). */
export function clearPersistedCache() {
  try {
    getStorage()?.removeItem(STORAGE_KEY)
  } catch {
    // Sem acesso ao armazenamento: não havia nada guardado.
  }
}
