import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !key) {
  // Falha cedo e com mensagem clara se as variáveis não foram configuradas.
  throw new Error(
    'Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no .env.local (ou nas Environment Variables da Vercel)',
  )
}

/** Cliente único do Supabase, tipado com o schema do banco. */
export const supabase = createClient<Database>(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true, // necessário para o retorno do login com Google
  },
})

/**
 * Conexão avulsa, só na memória: não lê, não troca e não encerra a sessão aberta
 * no app. Usada para conferir a senha atual antes de trocá-la.
 */
export function createIsolatedClient() {
  return createClient<Database>(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      // Chave própria: os avisos entre abas da sessão principal não passam por aqui.
      storageKey: 'duofit-password-check',
    },
  })
}
