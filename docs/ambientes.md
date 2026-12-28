# Ambientes: desenvolvimento e produção

O DuoFit tem dois ambientes completos e separados. Nada do que é testado em dev encosta nos dados,
nas fotos ou nas notificações dos usuários reais.

| | **Desenvolvimento** | **Produção** |
|---|---|---|
| Branch | `develop` (e branches de tarefa que partem dela) | `main` |
| Vercel | deploy de *Preview*, com domínio fixo de dev | deploy de *Production*, no domínio atual |
| Supabase | projeto **DuoFit Dev** | projeto atual |
| Dados | contas de teste (`supabase/seed/contas-teste.sql`) | usuários reais |
| App instalado | "DuoFit Dev", ícone com etiqueta DEV, barra dourada e etiqueta "DEV" na tela | "DuoFit" |
| `VITE_APP_ENV` | `development` | `production` (ou vazio) |

Decisão registrada em [ADR 0006](decisions/0006-ambientes-dev-e-producao.md).

## Fluxo do dia a dia

1. O trabalho acontece na `develop`. Cada push publica sozinho no domínio de dev.
2. Se a mudança tem migration nova: **aplique em dev** (`npm run db:push`, veja abaixo) antes de testar.
3. Teste no domínio de dev (celular de verdade, 375px, fluxos afetados, `docs/qa-checklist.md`).
4. Aprovado: suba a versão e o changelog (veja `CLAUDE.md` → "Versão e changelog").
5. Se houver migration: aplique **em produção** (`npx -y supabase@3.8.0 db push --remote=<ref-de-producao>`).
   Migrations são escritas para funcionar com a versão anterior do app, então rode antes do merge.
6. Faça o merge `develop` → `main` (pull request no GitHub). A produção atualiza sozinha.

Regra de ouro: **produção só muda com a sua aprovação**, pelo merge na `main`.

---

## Configuração inicial (uma vez)

Os passos A a F são feitos por você nos painéis. Nenhuma senha, chave secreta ou token vai para o
Git, para a Vercel (além das chaves públicas `VITE_*`) ou para o chat.

### A. GitHub

1. *Settings → General → Default branch*: troque para **`develop`**. Assim pull requests e novas
   sessões partem da versão de dev.
2. (Recomendado) *Settings → Branches → Add rule* para `main`: exigir pull request antes do merge.
   Assim ninguém (nem eu) publica em produção sem passar por você.
3. Depois que a Vercel estiver apontando para a `main` (passo B.1), a branch antiga
   `claude/lucid-franklin-v4ua6l` pode ser apagada.

### B. Vercel (projeto atual, não crie outro)

1. *Settings → Git → Production Branch*: **`main`**. A partir daí, só a `main` publica em produção.
2. *Settings → Environment Variables*: cada variável passa a ter um valor por ambiente.
   - **Production:** os valores de hoje (Supabase atual), mais `VITE_APP_ENV` = `production`.
   - **Preview:** os valores do projeto DuoFit Dev (passo C), mais `VITE_APP_ENV` = `development`.

   | Variável | Production | Preview |
   |---|---|---|
   | `VITE_SUPABASE_URL` | URL do projeto atual | URL do DuoFit Dev |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | chave pública atual | chave pública do DuoFit Dev |
   | `VT_VAPID_PUBLIC_KEY` | pública de produção (em todos os ambientes) | — |
   | `VITE_VAPID_PUBLIC_KEY` | — | pública de dev (passo E) |
   | `VITE_GOOGLE_CLIENT_ID` | o mesmo | o mesmo |
   | `VITE_APP_ENV` | `production` | `development` |
   | `VITE_ENABLE_DEV_LOGIN` | — (não criar) | `true` |
   | `VITE_DEV_SUPABASE_URL` | — (não criar) | URL do DuoFit Dev, igual a `VITE_SUPABASE_URL` |

   Todas são do tipo **Config** (valores públicos, que vão para o navegador). A Vercel recusa salvar uma
   variável `VITE_*` do tipo *Secret* e não deixa trocar o tipo depois: apague e crie de novo como Config.
   Para escolher o ambiente, abra *Environments ›* no seletor e marque só Production **ou** só Preview
   (o seletor vem com Production marcado; *Preview Branches* prenderia o valor a uma branch só).
   A chave VAPID usa os dois nomes de propósito: o build lê `VITE_VAPID_PUBLIC_KEY` primeiro e, sem ela,
   `VT_VAPID_PUBLIC_KEY` (`vite.config.ts`). A de produção (`VT_…`) fica como está; a de dev (`VITE_…`) existe
   só em Preview e tem prioridade lá. Não crie `VITE_VAPID_PUBLIC_KEY` em Production.
3. *Settings → Domains → Add*: um domínio fixo para dev (sugestão: `duo-fit-dev.vercel.app`, se
   estiver livre) e, na edição dele, ligue ao **Git branch `develop`**. Esse endereço é o que vai
   no Supabase Dev, no Google e no `VAPID_SUBJECT` de dev.
4. *Settings → Deployment Protection*: no plano gratuito, os previews podem pedir login da Vercel.
   Para você testar sozinho, tudo bem. Para outra pessoa testar o dev, desligue a proteção para os
   previews (feito: a proteção está desligada, para o PWA de dev abrir no iPhone).
5. Faça um push qualquer na `develop` (ou *Redeploy*) para o build usar as variáveis novas.

### C. Supabase: projeto DuoFit Dev

1. Crie o projeto como no README ("1. Criar o projeto no Supabase"), com o nome **DuoFit Dev**, a
   mesma região e as mesmas opções. Guarde a senha do banco num gerenciador de senhas.
   No plano gratuito, um projeto parado por 7 dias é pausado: é só clicar em *Restore* quando voltar.
2. Aplique as migrations **pela CLI** (passo F). Não precisa colar nada no SQL Editor.
3. Contas de teste: abra `supabase/seed/contas-teste.sql` no seu computador, troque a senha na linha
   marcada com `<<<` (sem salvar no Git) e rode no SQL Editor **do DuoFit Dev**. Os e-mails são públicos
   (estão no repositório): use uma senha forte.
   - **Acesso rápido na tela de login:** quatro botões entram direto nessas contas. Aparecem com `VITE_APP_ENV=development`,
     `VITE_ENABLE_DEV_LOGIN=true` e `VITE_DEV_SUPABASE_URL` igual a `VITE_SUPABASE_URL` (na Vercel, só em Preview; no
     computador, no `.env.development.local`). Mudou uma variável na Vercel, faça *Redeploy*.
   - A senha **não** vai em variável: o app pede uma vez por aparelho e guarda só ali. "Trocar a senha guardada" pede de novo.
   - Mudou um e-mail no script? Mude também em `src/features/auth/devLogin/devTestAccounts.ts`.
4. *Authentication → URL Configuration*:
   - **Site URL:** o domínio de dev (B.3);
   - **Redirect URLs:** `https://<dominio-de-dev>/**`, `http://localhost:5173/**` e, para os previews
     de cada commit, `https://*-<seu-time>.vercel.app/**` (o Supabase aceita curinga).
5. *Authentication → Sign In / Providers → Google*: ligue com o **mesmo** Client ID e Client Secret
   do projeto atual (o secret fica só no Supabase) e inclua o Client ID em *Authorized Client IDs*,
   igual à produção.

### D. Google Cloud (mesmo cliente "DuoFit Web")

1. *Origens JavaScript autorizadas*: adicione `https://<dominio-de-dev>`. O Google não aceita curinga,
   então nos previews de commit (URL aleatória) o login com Google não aparece; use e-mail e senha.
2. *URIs de redirecionamento autorizados*: adicione `https://<ref-do-dev>.supabase.co/auth/v1/callback`.

### E. Notificações push no DuoFit Dev

Siga a seção "Notificações push" do README **no projeto DuoFit Dev**, com estas diferenças:

- gere um **par VAPID novo** só para dev (nunca reaproveite a chave privada de produção);
- a migration já foi aplicada pela CLI (pule o passo 3);
- publique a função pela CLI: `npm run functions:deploy` (vai para o projeto vinculado, o dev);
- no Vault e nos secrets da função, use a URL do projeto dev e `VAPID_SUBJECT` = domínio de dev;
- a chave **pública** de dev vai na Vercel como `VITE_VAPID_PUBLIC_KEY`, tipo Config, só em Preview (B.2);
  a `VT_VAPID_PUBLIC_KEY` de produção não muda;
- teste no iPhone com o app "DuoFit Dev" instalado pelo domínio de dev: *Perfil → Ativar notificações → Enviar teste*.

### F. Supabase CLI no seu computador

Pré-requisito: Node.js 22 ou mais novo (`node -v` no terminal). Não precisa instalar a CLI: os
scripts `npm run db:*` baixam a versão fixa (3.8.0) na primeira vez. Rode tudo **na pasta do projeto**,
na branch `develop` atualizada (`git checkout develop && git pull`).

**1. Entrar na sua conta do Supabase** (abre o navegador; o token fica guardado no seu computador):

```bash
npm run db:login
```

**2. Vincular a pasta ao DuoFit Dev.** O ref é o código do projeto (aparece na URL do painel,
`supabase.com/dashboard/project/<ref>`, e em *Project Settings → General*):

```bash
npm run db:link -- --project-ref <ref-do-dev>
```

Se pedir a senha do banco, digite a do DuoFit Dev (ela não aparece enquanto você digita). O vínculo
fica em `supabase/.temp/`, que está no `.gitignore`.

**3. Conferir e aplicar as migrations em dev:**

```bash
npm run db:status
```

Mostra uma tabela: coluna *Local* = arquivos do repositório; *Remote* = o que já está no banco.
No projeto novo, *Remote* vem vazio. Então:

```bash
npm run db:push
```

A CLI mostra `Target: project DuoFit Dev (…) · production` (esse "production" é o nome que o Supabase dá
à versão principal de qualquer projeto, não a nossa produção: confira o **nome** do projeto), lista as
migrations e pergunta `Yes / No` com o cursor em No. Use a seta ← para ir a Yes e aperte Enter. Rode `npm run db:status`
de novo: as duas colunas devem ficar iguais.

**4. Produção: registrar o que já foi aplicado à mão** (uma vez só; feito em 2026-12-26).

A produção recebeu as migrations pelo SQL Editor, então a CLI ainda não sabe disso. Primeiro,
confirme no SQL Editor **de produção** que as mais recentes estão lá (as anteriores o app já usa):

```sql
select
  exists (select 1 from information_schema.columns
          where table_schema = 'public' and table_name = 'check_ins'
            and column_name = 'source_check_in_id')                       as m14,
  to_regclass('public.user_settings') is not null                         as m15,
  exists (select 1 from information_schema.routines r
          join information_schema.parameters p on p.specific_name = r.specific_name
          where r.routine_name = 'get_invite_preview' and p.parameter_name = 'is_open') as m16,
  (select not public from storage.buckets where id = 'avatars')           as m17,
  to_regprocedure('public.delete_check_in(uuid)') is not null             as m18;
```

Tudo `true`? Então marque as 18 como aplicadas (troque `<ref-de-producao>`):

```bash
npx -y supabase@3.8.0 migration repair --status applied 20261213000000 20261214000000 20261215000000 20261216000000 20261217000000 20261218000000 20261219000000 20261220000000 20261221000000 20261222000000 20261223000000 20261224000000 20261225000000 20261226000000 20261227000000 20261228000000 20261229000000 20261230000000 --remote=<ref-de-producao>
```

Ele só escreve no histórico da CLI (não roda SQL nenhum). Confira:

```bash
npx -y supabase@3.8.0 migration list --remote=<ref-de-producao>
```

Se algum `m1x` vier `false`, pare e rode só as que faltam com `npx -y supabase@3.8.0 db push --remote=<ref-de-producao>`
depois de marcar como aplicadas apenas as anteriores.

### Comandos do dia a dia

| Quero… | Comando | Onde age |
|---|---|---|
| ver o que falta aplicar em dev | `npm run db:status` | dev (vinculado) |
| aplicar migrations em dev | `npm run db:push` | dev |
| ver o que falta em produção | `npx -y supabase@3.8.0 migration list --remote=<ref-de-producao>` | produção |
| aplicar em produção | `npx -y supabase@3.8.0 db push --remote=<ref-de-producao>` | produção |
| simular sem aplicar em dev | `npm run db:push -- --dry-run` | — |
| criar o arquivo de uma migration nova | `npm run db:new -- nome_curto` | só cria o arquivo |
| publicar a Edge Function em dev | `npm run functions:deploy` | dev |
| publicar a Edge Function em produção | `npx -y supabase@3.8.0 functions deploy send-push --no-verify-jwt --use-api --remote=<ref-de-producao>` | produção |

Os scripts `npm run db:*` agem **sempre no projeto vinculado (dev)**: eles já passam `--remote` (sem valor)
para a CLI, que na versão 3 usaria um banco local (Docker) sem ele. Produção não tem script de propósito:
o comando é digitado inteiro, com o ref dela em `--remote=<ref>`. O `--` depois do nome de um script passa
o resto para a CLI (ex.: `npm run db:push -- --dry-run`). Não acrescente `--remote=<ref>` a um script
`db:*`: a CLI recusa `--remote` repetido.

### Lançar a versão 1.1.0 (Duelo entre Casais)

O código já está pronto na `develop`: `COUPLES_DUEL_ENABLED` ligada, versão e data no histórico. Falta, nesta ordem:

1. Confirmar que o dev tem todas as migrations (`npm run db:status`) e testar no celular.
2. Aplicar em produção as migrations `20261231000000`, `20261231010000`, `20261231020000`, `20261231030000` e `20261231040000`
   (comando da tabela acima) **antes** do merge: a versão 1.0 do app continua funcionando com elas, mas a 1.1 não funciona sem elas.
3. Fazer o merge `develop` → `main` e conferir um Duelo no Casal já em andamento.

A função `send-push` e as variáveis da Vercel não mudam nesta versão. Se o app der problema depois do merge, use
*Instant Rollback* na Vercel: o banco novo funciona com a versão anterior (que não sabe mostrar um Duelo entre Casais já criado).

### Cuidados

- Nunca edite uma migration que já foi aplicada: crie outra com data nova.
- Antes de qualquer `db push` em produção, rode o `migration list` dela e leia a lista.
- Não rode `supabase config push` nem `supabase db reset --linked`: o primeiro sobrescreve as
  configurações de Auth do projeto; o segundo apaga o banco.
- Não passe senha na linha de comando (`--password`, URL com senha): deixe a CLI perguntar.
- Os dados de dev são de teste. Não copie dados de produção para dev (fotos e pesos são privados).

## Problemas comuns

- **App de dev mostrando dados de produção:** as variáveis de Preview na Vercel não foram trocadas
  ou o deploy é anterior à troca. Corrija (B.2) e faça *Redeploy* do último deploy da `develop`.
- **Acesso rápido não aparece no login de dev:** no log do build da Vercel, procure `[DuoFit Dev] Acesso rápido`: a linha diz qual
  variável faltou ou não bate. Corrija em Preview e faça *Redeploy*.
- **Etiqueta "DEV" não aparece no domínio de dev:** falta `VITE_APP_ENV=development` em Preview.
- **Botão do Google não aparece em dev:** o domínio não está nas origens autorizadas (D.1), ou é um
  preview de commit (sem Google, use e-mail).
- **`db:push` diz "Remote database is up to date":** não há migration nova; está tudo certo.
- **`db push` em produção quer reaplicar tudo:** o passo F.4 (repair) ainda não foi feito.
- **"Make sure Docker is running" / `127.0.0.1:54322`:** o comando foi sem `--remote` e tentou um banco
  local. Use os scripts `npm run db:*` (que já passam `--remote`) ou acrescente `--remote`.
