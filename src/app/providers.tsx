import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { LucideProvider } from 'lucide-react'
import type { ReactNode } from 'react'
import { AuthProvider } from '@/contexts/AuthContext'

/**
 * React Query guarda em cache as respostas do Supabase e recarrega quando
 * necessário (ao voltar para a aba, após mutações etc.).
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // dados "frescos" por 30s antes de recarregar em segundo plano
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
    <QueryClientProvider client={queryClient}>
      <LucideProvider strokeWidth={ICON_STROKE_WIDTH}>
        <AuthProvider>{children}</AuthProvider>
      </LucideProvider>
    </QueryClientProvider>
  )
}
