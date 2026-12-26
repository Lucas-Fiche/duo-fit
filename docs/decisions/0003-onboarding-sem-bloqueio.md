# 0003 — Onboarding com instalação, sem bloqueio

- **Status:** Aceita
- **Data:** 2026-12-18

## Contexto
O app funciona melhor instalado (push no iPhone, tela cheia), mas obrigar a instalação travaria quem está num
navegador sem suporte, num navegador embutido de outro app ou sem permissão no aparelho.

## Decisão
O tutorial tem um último slide de instalação adaptado ao aparelho (`installScenario.ts`: in-app, prompt, installed,
ios, fallback), que só aparece fora do modo standalone (um slide a menos com o app instalado). Pular, Esc e
"Continuar no navegador" sempre fecham. Se o banco falhar ao ler ou gravar o "visto", o tutorial não abre e a entrada nunca trava.

## Consequências
Ninguém fica preso, e a instalação continua disponível em Perfil → Instalar App. A taxa de instalação depende da
persuasão do slide, não de obrigação. O "visto" fica em `user_settings.onboarding_completed` (privado) e no aparelho.
