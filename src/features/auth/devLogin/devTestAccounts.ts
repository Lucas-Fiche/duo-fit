export type DevTestAccount = { name: string; email: string; avatarClass: string }

/**
 * Contas criadas por supabase/seed/contas-teste.sql. Mudou um e-mail lá, mude aqui.
 * A senha nunca entra neste arquivo: o repositório é público.
 */
export const DEV_TEST_ACCOUNTS: DevTestAccount[] = [
  { name: 'Lucas', email: 'lucas.teste@example.com', avatarClass: 'bg-coral text-white' },
  { name: 'Ana', email: 'ana.teste@example.com', avatarClass: 'bg-teal-accent text-white' },
  { name: 'Bruno', email: 'bruno.teste@example.com', avatarClass: 'bg-blue-accent text-white' },
  { name: 'Carla', email: 'carla.teste@example.com', avatarClass: 'bg-pink-accent text-white' },
]
