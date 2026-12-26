import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useRequiredUser } from '@/contexts/AuthContext'
import { hasLocalOnboarding, setLocalOnboarding } from '@/lib/onboardingStorage'
import { queryKeys } from '@/lib/queryKeys'
import { getOnboardingCompleted, saveOnboardingCompleted } from '@/services/onboarding.service'

/**
 * Decide se o tutorial de primeiro acesso deve abrir.
 *  - Registro local de "visto" → nunca abre (nem consulta o banco).
 *  - Banco diz "visto" → guarda o registro local e não abre.
 *  - Banco diz "não visto" (ou a tabela ainda não existe) → abre.
 *  - Erro de rede → não abre agora; tenta de novo na próxima abertura.
 */
export function useOnboarding() {
  const user = useRequiredUser()
  const queryClient = useQueryClient()
  const localDone = hasLocalOnboarding(user.id)
  const query = useQuery({
    queryKey: queryKeys.onboarding(user.id),
    queryFn: () => getOnboardingCompleted(user.id),
    retry: 1,
    staleTime: Infinity,
  })

  useEffect(() => {
    if (query.data === true) setLocalOnboarding(user.id)
    // Concluiu sem rede ou com a gravação falhando: sincroniza agora.
    if (query.data === false && localDone) void saveOnboardingCompleted(user.id).catch(() => undefined)
  }, [query.data, localDone, user.id])

  const shouldShow = !localDone && query.isSuccess && query.data !== true

  /** Já viu o tutorial antes (neste aparelho ou em outro). */
  const alreadySeen = localDone || query.data === true

  /** Concluiu ou pulou: marca na hora (local + cache) e grava no banco em segundo plano. */
  function complete() {
    setLocalOnboarding(user.id)
    queryClient.setQueryData(queryKeys.onboarding(user.id), true)
    void saveOnboardingCompleted(user.id).catch(() => undefined)
  }

  return { shouldShow, alreadySeen, complete }
}
