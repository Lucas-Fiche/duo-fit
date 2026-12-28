# 0007 — Duelo entre Casais como modalidade do mesmo desafio

- **Status:** Aceita
- **Data:** 2026-12-26

## Contexto
O app supunha 2 pessoas por desafio: "o outro membro" era sempre o parceiro. O Duelo entre Casais (2 × 2) precisa de
4 pessoas, equipes, convites diferentes e um placar por casal, sem duplicar telas nem quebrar os desafios existentes.

## Decisão
Uma modalidade no próprio desafio (`challenges.mode`: `couple` | `teams`) em vez de um fluxo paralelo.

- **"O casal" = membros do mesmo desafio com o mesmo `team_id`** (nulo para os dois no Duelo no Casal). A mesma conta
  vale nas duas modalidades: `private.partner_of` e `is_my_couple` no banco, `partner` e `duel` no `ChallengeContext`.
- **Placar em uma regra só:** `src/lib/standings.ts` transforma pessoas ou casais em "lados" (`Side`). Resultado,
  Histórico, aviso do último dia e card de compartilhar usam o mesmo cálculo.
- **Três convites:** o código do desafio chama o casal adversário e cada casal tem o próprio código para o par.
- **O que só o casal vê mora em outra tabela** (`check_in_details`: litros de água e motivo do Day Off), porque a RLS
  protege linhas, não colunas.
- **Sem Meta Cooperativa:** o bônus de Treino em Casal entra no placar do casal.

## Consequências
Código novo nunca pode supor "o outro membro = parceiro" nem ler `members[1]`: use `partner`, `duel` ou `partner_of`.
Textos que mudam por modalidade ficam em `src/constants/challengeModes.ts`. Litros e motivo do Day Off são lidos só de
`check_in_details`; as colunas em `check_ins` são a entrada e ficam para compatibilidade com a versão 1.0.
A criação ficou só em dev até a 1.1.0; desde então está ligada nos dois ambientes (`COUPLES_DUEL_ENABLED`, `src/lib/env.ts`).
