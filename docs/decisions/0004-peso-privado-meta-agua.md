# 0004 — Peso privado e meta de água derivada

- **Status:** Aceita
- **Data:** 2026-12-15

## Contexto
A meta de água de cada pessoa vem do peso (35 ml/kg, arredondado a 500 ml). O peso é privado, mas uma função
pública que devolvesse a meta permitiria ao parceiro deduzir a faixa de peso.

## Decisão
O banco calcula a meta numa função interna (`water_goal_ml`, SECURITY DEFINER, sem permissão de execução para os papéis
do app), usada só pelo trigger que valida o check-in de água. O app refaz a conta no cliente apenas com as pesagens
do próprio usuário (`src/constants/water.ts`). O RLS de `weight_logs` restringe tudo ao dono.

## Consequências
O peso nunca sai para o parceiro. A regra existe em dois lugares (SQL e TypeScript) e precisa mudar junto.
O litro registrado (`water_ml`) continua visível ao casal, o que dá uma informação indireta e aceita sobre a meta.
