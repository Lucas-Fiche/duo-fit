/// <reference types="vite/client" />

// Tipagem das variáveis de ambiente usadas no app (veja .env.example).
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY: string
  /** Chave pública VAPID das notificações push (opcional: sem ela o push fica desligado). */
  readonly VITE_VAPID_PUBLIC_KEY?: string
  /** Client ID (público) do Google para o login pelo Google Identity Services. */
  readonly VITE_GOOGLE_CLIENT_ID?: string
  /** "development" no ambiente de testes (Preview da Vercel); vazio ou "production" em produção. */
  readonly VITE_APP_ENV?: 'development' | 'production'
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/** Identificador do build (data da publicação): troca o cache guardado a cada nova versão. */
declare const __BUILD_ID__: string

/** Versão do app ("version" do package.json), injetada pelo Vite. Use APP_VERSION de @/constants/changelog. */
declare const __APP_VERSION__: string

/** Mostrar o acesso rápido às contas de teste? Decidido no build (vite.config.ts); em produção é sempre falso. */
declare const __DEV_LOGIN__: boolean
