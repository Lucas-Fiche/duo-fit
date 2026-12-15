import { QueryClient } from '@tanstack/react-query'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { LucideProvider } from 'lucide-react'
import type { ReactNode } from 'react'
import { AuthProvider } from '@/contexts/AuthContext'
import { CACHE_MAX_AGE_MS, persistOptions } from '@/lib/queryPersistence'

/**
 * React Query guarda em cache as respostas do Supabase e recarrega quando
 * necessário (ao voltar para a aba, após mutações etc.). O cache também fica
 * guardado no aparelho (veja lib/queryPersistence.ts).
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // dados "frescos" por 30s antes de recarregar em segundo plano
      // Dados sem uso ficam 24 h na memória (antes: 5 min). Voltar a uma tela
      // depois de um tempo mostra o que já tinha e atualiza em segundo plano,
      // sem esqueleto. Precisa ser ≥ o tempo do cache guardado no aparelho.
      gcTime: CACHE_MAX_AGE_MS,
      retry: 1,
    },
  },
})
// Dados do desafio (placar, Feed, Evolução…) chegam atualizados pelo Realtime
// e ao voltar ao app (useChallengeRealtime): não precisam recarregar a cada
// troca de aba. Ficam "frescos" por 5 min.
queryClient.setQueryDefaults(['challenge'], { staleTime: 5 * 60_000 })

/** Traço dos ícones do app inteiro: 2.5 deixa o lucide mais "cheio", no estilo dos botões táteis. */
const ICON_STROKE_WIDTH = 2.5

export function Providers({ children }: { children: ReactNode }) {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={persistOptions}
      // O que veio do aparelho aparece na hora, mas pode estar velho (o parceiro
      // fez check-in com o app fechado): marca tudo como velho e as telas abertas
      // buscam a versão nova em segundo plano, sem esqueleto.
      onSuccess={() => void queryClient.invalidateQueries()}
    >
      <LucideProvider strokeWidth={ICON_STROKE_WIDTH}>
        <AuthProvider>{children}</AuthProvider>
      </LucideProvider>
    </PersistQueryClientProvider>
  )
}
