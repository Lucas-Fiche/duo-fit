import type { Session, User } from '@supabase/supabase-js'
import { useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { clearAccountStorage } from '@/lib/accountStorage'
import { clearLocalOnboarding } from '@/lib/onboardingStorage'
import { clearPersistedCache } from '@/lib/queryPersistence'
import { supabase } from '@/lib/supabase'

type AuthContextValue = {
  session: Session | null
  user: User | null
  /** true até sabermos se existe sessão salva (evita "piscar" a tela de login). */
  isLoading: boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // 1. Sessão já salva no navegador (localStorage).
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setIsLoading(false)
    })

    // 2. Mudanças futuras: login, logout, renovação de token, retorno do Google.
    //    Atenção: não chame outras funções do Supabase com await aqui dentro
    //    (a documentação alerta para deadlock); apenas atualize o estado.
    const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession)
      setIsLoading(false)
      // Ao sair, limpa todo o cache (na memória e o guardado no aparelho)
      // para não vazar dados para outra conta.
      if (event === 'SIGNED_OUT') {
        queryClient.clear()
        clearPersistedCache()
        clearLocalOnboarding()
        clearAccountStorage()
      }
    })

    return () => data.subscription.unsubscribe()
  }, [queryClient])

  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, isLoading }}>{children}</AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth precisa estar dentro de <AuthProvider>')
  return context
}

/** Usuário logado garantido (usar só dentro de rotas protegidas). */
export function useRequiredUser(): User {
  const { user } = useAuth()
  if (!user) throw new Error('useRequiredUser usado fora de uma rota protegida')
  return user
}
