# Registro de decisões (ADRs)

Decisões de arquitetura e produto que não são óbvias pelo código. Cada ADR é curto: um parágrafo por seção.

## Formato

Arquivo `NNNN-titulo-curto.md` (numeração sequencial, nunca reaproveitada):

```markdown
# NNNN — Título

- **Status:** Aceita | Substituída por NNNN | Obsoleta
- **Data:** AAAA-MM-DD

## Contexto
O problema e as restrições.

## Decisão
O que foi escolhido.

## Consequências
O que ganhamos, o que perdemos e o que fica proibido ou obrigatório.
```

Para mudar uma decisão, crie um ADR novo e marque o antigo como "Substituída por".

## Índice

| ADR | Decisão |
|---|---|
| [0001](0001-google-id-token.md) | Login Google com `signInWithIdToken` (GIS) em vez de OAuth por redirecionamento |
| [0002](0002-recharts-glossybar.md) | recharts + `GlossyBar` para os gráficos |
| [0003](0003-onboarding-sem-bloqueio.md) | Onboarding com slide de instalação, sem bloqueio |
| [0004](0004-peso-privado-meta-agua.md) | Peso privado mesmo com a meta de água derivada dele |
| [0005](0005-sem-admin-no-beta.md) | Sem painel `/admin` no beta |
| [0006](0006-ambientes-dev-e-producao.md) | Ambientes de dev e produção separados (`develop`/`main`, dois projetos Supabase, CLI) |
| [0007](0007-duelo-entre-casais.md) | Duelo entre Casais como modalidade do mesmo desafio (`team_id` define o casal) |
| [0008](0008-dois-desafios-ao-mesmo-tempo.md) | Um desafio de cada modalidade ao mesmo tempo, com check-in nos dois |
| [0009](0009-conquistas-para-sempre.md) | Conquistas da pessoa, para sempre, gravadas no banco e com contador |
