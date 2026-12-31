/**
 * Versões e novidades (Perfil → "Versões e novidades").
 *
 * Como publicar uma versão nova:
 * 1. Suba o "version" do package.json (ex.: 1.0.0 → 1.1.0). É a fonte única:
 *    o Vite injeta o valor em APP_VERSION.
 * 2. Adicione um bloco NOVO no TOPO de CHANGELOG com a mesma versão e a
 *    data do lançamento no horário local, em ISO ("2026-12-25").
 * Textos para quem usa o app: curtos, sem termos técnicos.
 */

/** Versão do build atual, vinda do package.json. */
export const APP_VERSION = __APP_VERSION__

export type ChangeKind = 'Novidade' | 'Melhoria' | 'Correção'

/** Ordem e títulos dos grupos dentro de cada versão (só aparecem os que têm itens). */
export const CHANGE_GROUPS: { kind: ChangeKind; title: string }[] = [
  { kind: 'Novidade', title: 'Novidades' },
  { kind: 'Melhoria', title: 'Melhorias' },
  { kind: 'Correção', title: 'Correções' },
]

export type ChangelogEntry = {
  version: string
  /** Data do lançamento no horário local, em ISO (AAAA-MM-DD). */
  date?: `${number}-${number}-${number}`
  title: string
  changes: { kind: ChangeKind; text: string }[]
}

/** Da mais recente para a mais antiga. */
export const CHANGELOG: ChangelogEntry[] = [
  {
    version: '1.1.2',
    date: '2026-12-30',
    title: 'Metas pessoais mais compactas',
    changes: [
      { kind: 'Melhoria', text: 'Metas pessoais ocupam bem menos espaço no Perfil: dois botões e, depois de preencher, um card só com a meta de água e o peso.' },
      { kind: 'Melhoria', text: 'Nova arte das capivaras no Login, em Criar desafio e no Diário vazio.' },
    ],
  },
  {
    version: '1.1.1',
    date: '2026-12-30',
    title: 'Novas conquistas e metas pessoais de cara nova',
    changes: [
      { kind: 'Novidade', text: '16 conquistas novas no Livro, que agora tem 28 medalhas. O que vocês já fizeram conta!' },
      { kind: 'Novidade', text: 'Suas conquistas agora são suas para sempre: continuam no Livro quando um desafio acaba. Ganhou de novo em outro? A medalha mostra ×2, ×3…' },
      { kind: 'Novidade', text: 'Conquistas de Duelo: uma seção só para as histórias do Duelo entre Casais, da estreia à virada épica.' },
      { kind: 'Novidade', text: 'Novos mascotes no Duelo entre Casais: araras-canindé, tucanos e veados-campeiros entram no lugar de onças, ariranhas e lobos.' },
      { kind: 'Novidade', text: 'Diário: novo filtro “Treinos”, só com os treinos, sem conquistas, água ou dieta.' },
      { kind: 'Novidade', text: 'Novo ícone e nova logo do DuoFit, com as duas capivaras. Se o ícone antigo continuar na sua tela inicial, remova o app e instale de novo.' },
      { kind: 'Novidade', text: 'Meta de Água no Feed: card mais limpo, que se enche de água quando aparece na tela.' },
      { kind: 'Melhoria', text: 'Metas pessoais agora são dois cards no Perfil: um para a meta de água e outro para o peso da semana.' },
      { kind: 'Melhoria', text: 'Registre ou edite o peso sem sair do Perfil.' },
      { kind: 'Melhoria', text: 'Nova tela do peso da semana: campo maior, seu último registro e a meta de água calculada enquanto você digita, com uma gota que enche e esvazia até lá.' },
      { kind: 'Melhoria', text: 'Placar do Duelo: uma peça para os pontos de cada um e uma barra rosa para o bônus de treinar juntos.' },
      { kind: 'Melhoria', text: 'Aba Regras mais direta, com menos texto.' },
      { kind: 'Melhoria', text: 'Perfil: a foto e o nome da sua dupla no topo.' },
      { kind: 'Melhoria', text: 'Tela de abertura mais limpa, só com a marca do DuoFit.' },
      { kind: 'Melhoria', text: 'Menu inferior mais vivo: os botões respondem ao toque com uma animação leve.' },
      { kind: 'Melhoria', text: 'Fotos dos casais bem maiores no Placar do Duelo.' },
      { kind: 'Melhoria', text: 'Sala de espera: “Cancelar desafio” agora tem cara de botão, igual ao da aba Regras.' },
    ],
  },
  {
    version: '1.1.0',
    date: '2026-12-28',
    title: 'Duelo entre Casais',
    changes: [
      { kind: 'Novidade', text: 'Duelo entre Casais: chame outro casal e disputem quem soma mais pontos, com nome, cor e mascotes para cada dupla.' },
      { kind: 'Novidade', text: 'Diário e Evolução do duelo, com filtro “Meu Casal” e gráficos por casal ou por pessoa.' },
      { kind: 'Novidade', text: 'Dois desafios ao mesmo tempo: um Duelo no Casal e um Duelo entre Casais. Troque pelo botão no topo da tela.' },
      { kind: 'Novidade', text: 'O mesmo check-in pode valer nos dois desafios, com os pontos de cada um.' },
      { kind: 'Melhoria', text: 'Treino em Casal de cara nova no Diário: card rosa com as fotos do casal e corações que sobem e se cruzam no topo.' },
      { kind: 'Melhoria', text: 'Status de Hoje com as fotos de cada um e o nome dos casais em destaque.' },
      { kind: 'Melhoria', text: 'Editar Perfil mais simples: botão de salvar sempre à vista e uma tela só para trocar a senha.' },
      { kind: 'Melhoria', text: 'Meta de Hidratação agora fica em “Metas pessoais”, direto no Perfil.' },
      { kind: 'Melhoria', text: 'Prêmios com imagens em 3D no lugar dos emojis, com 11 opções para criar a sua recompensa.' },
      { kind: 'Melhoria', text: 'Tutorial atualizado com os dois tipos de duelo. Reveja quando quiser no Perfil.' },
      { kind: 'Melhoria', text: 'Criar desafio ficou em duas etapas: primeiro a modalidade, depois as regras.' },
      { kind: 'Melhoria', text: 'Litros de água e motivo do Day Off continuam só entre você e seu par, mesmo jogando contra outro casal.' },
      { kind: 'Melhoria', text: 'A meta de pontos personalizada agora vira um card, no mesmo jeito da “Nova recompensa”.' },
      { kind: 'Correção', text: '“Ver treino” agora abre direto na postagem do treino no Diário.' },
      { kind: 'Correção', text: '“Nova recompensa” e a meta personalizada não abrem mais o teclado por cima do formulário.' },
      { kind: 'Melhoria', text: 'Atualizações bem mais leves: cada versão nova baixa só o que mudou.' },
      { kind: 'Melhoria', text: 'As letras do app agora fazem parte dele: aparecem certas até sem internet.' },
      { kind: 'Correção', text: 'O tutorial não abre de novo ao trocar de celular ou entrar outra vez na conta.' },
      { kind: 'Correção', text: 'Com sinal fraco, o app continua mostrando o que já tinha carregado e oferece “Tentar de novo” no que faltou.' },
      { kind: 'Correção', text: 'Fechar o menu de compartilhar o convite não copia mais o link sem querer.' },
      { kind: 'Correção', text: 'Sair da conta vale só para aquele aparelho e funciona até sem internet.' },
      { kind: 'Correção', text: 'Mais proteção para a sua conta, as suas fotos e os seus dados.' },
    ],
  },
  {
    version: '1.0.0',
    date: '2026-12-25',
    title: 'Lançamento inicial do DuoFit',
    changes: [
      { kind: 'Novidade', text: 'Desafio a dois com Placar Competitivo e Meta Cooperativa do casal, com prêmios para cada um.' },
      { kind: 'Novidade', text: 'Check-in rápido por categoria de treino, com foto na hora e nível de esforço.' },
      { kind: 'Novidade', text: 'Treino em Casal: um check-in vale para os dois e dá bônus na Meta Cooperativa.' },
      { kind: 'Novidade', text: 'Hábitos diários: Meta de Água em garrafinhas e Dieta 100% com foto ou print.' },
      { kind: 'Novidade', text: 'Diário com feed do casal, reações, cutucadas e gráficos de evolução.' },
      { kind: 'Novidade', text: 'Livro de Conquistas com 12 medalhas por desafio e card para compartilhar nos Stories.' },
      { kind: 'Novidade', text: 'Pesagem semanal privada: seus registros geram um índice de evolução e ajustam sua meta de água. Só você vê.' },
      { kind: 'Novidade', text: 'Remover um check-in seu durante o desafio, com placar e meta atualizados na hora.' },
      { kind: 'Melhoria', text: 'Instalação na tela inicial, notificações no celular e tutorial de primeiro acesso.' },
    ],
  },
]

/**
 * "2026-12-25" → "25/12/2026". Parse manual de propósito: new Date("2026-12-25")
 * é lido como meia-noite UTC e, no Brasil, viraria o dia anterior.
 */
export function formatChangelogDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-')
  return `${day}/${month}/${year}`
}
