/**
 * Versões e novidades (Perfil → "Versões e novidades").
 *
 * Como publicar uma versão nova:
 * 1. Suba o "version" do package.json (ex.: 1.0.0 → 1.1.0). É a fonte única:
 *    o Vite injeta o valor em APP_VERSION.
 * 2. Adicione um bloco NOVO no TOPO de CHANGELOG com a mesma versão.
 * Textos para quem usa o app: curtos, sem termos técnicos.
 */

/** Versão do build atual, vinda do package.json. */
export const APP_VERSION = __APP_VERSION__

export type ChangeKind = 'Novidade' | 'Melhoria' | 'Correção'

export type ChangelogEntry = {
  version: string
  /** Data de referência, já em pt-BR (ex.: "26/12/2026"). */
  date?: string
  title: string
  changes: { kind: ChangeKind; text: string }[]
}

/** Da mais recente para a mais antiga. */
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '1.0.0',
    date: '26/12/2026',
    title: 'Lançamento inicial do DuoFit',
    changes: [
      { kind: 'Novidade', text: 'Desafio a dois com Placar Competitivo e Meta Cooperativa do casal, com prêmios para cada um.' },
      { kind: 'Novidade', text: 'Check-in rápido por categoria de treino, com foto na hora e nível de esforço.' },
      { kind: 'Novidade', text: 'Treino em Casal: um check-in vale para os dois e dá bônus na Meta Cooperativa.' },
      { kind: 'Novidade', text: 'Hábitos diários: Meta de Água em garrafinhas e Dieta 100% com foto ou print.' },
      { kind: 'Novidade', text: 'Diário com feed do casal, reações, cutucadas e gráficos de evolução.' },
      { kind: 'Novidade', text: 'Livro de Conquistas com 12 medalhas por desafio e card para compartilhar nos Stories.' },
      { kind: 'Novidade', text: 'Pesagem semanal privada: só você vê o seu peso, e ele define a sua meta de água.' },
      { kind: 'Novidade', text: 'Remover um check-in seu durante o desafio, com placar e meta atualizados na hora.' },
      { kind: 'Melhoria', text: 'Instalação na tela inicial, notificações no celular e tutorial de primeiro acesso.' },
    ],
  },
]
