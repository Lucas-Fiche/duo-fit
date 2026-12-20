# 0001 — Login Google com ID Token (GIS)

- **Status:** Aceita
- **Data:** 2026-12-15

## Contexto
O OAuth por redirecionamento do Supabase mostra o domínio do projeto Supabase na tela de consentimento do Google
e tira a pessoa do app, o que confunde e quebra o fluxo em PWA instalado.

## Decisão
Usar o Google Identity Services em popup, que devolve um ID Token, e trocá-lo por sessão com
`supabase.auth.signInWithIdToken`. O nonce é de uso único: o hash SHA-256 vai ao Google e o valor bruto vai ao Supabase
(`src/lib/googleIdentity.ts`, `src/services/auth.service.ts`). Sem `VITE_GOOGLE_CLIENT_ID`, ou se o script falhar,
o app usa `signInWithOAuth` como alternativa.

## Consequências
O consentimento mostra o domínio do DuoFit e o login não sai da página. Em troca, o Client ID precisa estar autorizado
no Google para cada domínio de deploy, e o script externo do Google precisa carregar. O client secret continua só no Supabase.
