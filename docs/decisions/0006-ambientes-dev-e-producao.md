# 0006 — Ambientes de desenvolvimento e produção separados

- **Status:** Aceita
- **Data:** 2026-12-26

## Contexto
Com a versão 1.0.0 em uso por pessoas reais, todo push ia direto para produção e as migrations eram coladas à mão
no SQL Editor do único banco, sem registro do que já tinha rodado. Um teste podia gravar no banco real, mandar push
para usuários ou expor fotos e pesos, e era fácil esquecer uma migration.

## Decisão
Dois ambientes completos: branch `develop` → Preview da Vercel com domínio fixo → projeto Supabase **DuoFit Dev**
(só contas de teste); branch `main` → Production da Vercel → projeto Supabase atual. O build sabe o ambiente por
`VITE_APP_ENV` (etiqueta DEV, nome, ícones e cor próprios). As migrations passam a ser aplicadas pela Supabase CLI
(`npm run db:*`, versão fixa), com o dev como projeto vinculado padrão e produção só com `--remote=<ref>`.

## Consequências
Produção só muda pelo merge na `main`, aprovado pelo dono. Toda migration roda em dev antes, e o histórico da CLI
mostra o que falta em cada banco. Custo: manter dois projetos (segredos, VAPID, Auth e Google configurados em cada um)
e o projeto gratuito de dev pausa se ficar parado. O login com Google só funciona no domínio fixo de dev, não nos
previews de commit. Fica proibido testar fluxos de escrita apontando para o banco de produção e copiar dados reais para dev.
