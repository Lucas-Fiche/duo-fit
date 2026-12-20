# 0005 — Sem painel `/admin` no beta

- **Status:** Aceita
- **Data:** 2026-12-20

## Contexto
Um painel administrativo no front exigiria papéis privilegiados, policies extras e, na prática, acesso amplo a dados
de todos os casais, aumentando a superfície de ataque de um app com repositório público.

## Decisão
Não existe rota `/admin` nem papel administrativo no app. Operações de suporte (rodar migrations, conferir dados,
criar contas de teste) são feitas pelo painel do Supabase e pelos scripts em `supabase/seed/`, por quem tem acesso ao projeto.

## Consequências
O cliente nunca precisa de chave privilegiada e o RLS segue simples (dono ou parceiro). O suporte é manual e
depende do painel. Se um admin for necessário, ele exige um ADR novo com desenho de segurança próprio (fora do bundle público).
