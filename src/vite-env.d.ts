/// <reference types="vite/client" />

// Tipagem das variáveis de ambiente usadas no app (veja .env.example).
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string
  /** Chave pública VAPID das notificações push (opcional: sem ela o push fica desligado). */
  readonly VITE_VAPID_PUBLIC_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
