// Medalhas 3D em WebP: 160px nas 12 primeiras e 256px nas outras (~8 a 18 KB cada).
// Importadas pelo Vite: o nome final ganha um hash (cache longo e seguro) e o
// service worker do PWA já baixa todas na instalação.
import casalFimDeSemanaADois from '@/assets/achievements/fim_de_semana_a_dois.webp'
import casalGrudadosNoRitmo from '@/assets/achievements/grudados_no_ritmo.webp'
import casalSalvaVidas from '@/assets/achievements/salva_vidas.webp'
import dueloEstreiaNaArena from '@/assets/achievements/estreia_na_arena.webp'
import dueloInvictos from '@/assets/achievements/invictos.webp'
import dueloNoLimite from '@/assets/achievements/no_limite.webp'
import dueloRivalidadeSaudavel from '@/assets/achievements/rivalidade_saudavel.webp'
import dueloViradaEpica from '@/assets/achievements/virada_epica.webp'
import dueloVitoriaNaArena from '@/assets/achievements/vitoria_na_arena.webp'
import indivClube50 from '@/assets/achievements/clube_50.webp'
import indivDeVoltaAoJogo from '@/assets/achievements/de_volta_ao_jogo.webp'
import indivCorujaAcademia from '@/assets/achievements/coruja_academia.webp'
import indivDisciplinaBalanca from '@/assets/achievements/disciplina_balanca.webp'
import indivDobradinha from '@/assets/achievements/dobradinha.webp'
import indivFimDeSemanaAtivo from '@/assets/achievements/fim_de_semana_ativo.webp'
import indivTanqueCheio from '@/assets/achievements/tanque_cheio.webp'
import casalMetaBatida from '@/assets/achievements/casal-4-meta-batida.webp'
import casalCutucadaEficaz from '@/assets/achievements/casal-3-cutucada-eficaz.webp'
import casalSintoniaFina from '@/assets/achievements/casal-2-sintonia-fina.webp'
import casalTreinoJuntos from '@/assets/achievements/casal-1-treino-juntos.webp'
import indivPrimeiroPasso from '@/assets/achievements/indiv-1-primeiro-passo.webp'
import indivFogoNoParquinho from '@/assets/achievements/indiv-2-fogo-no-parquinho.webp'
import indivImparavel from '@/assets/achievements/indiv-3-imparavel.webp'
import indivDescansoMerecido from '@/assets/achievements/indiv-4-descanso-merecido.webp'
import indivModoFera from '@/assets/achievements/indiv-5-modo-fera.webp'
import indivPolivalente from '@/assets/achievements/indiv-6-polivalente.webp'
import indivMadrugador from '@/assets/achievements/indiv-7-madrugador.webp'
import indivFocoTotal from '@/assets/achievements/indiv-8-foco-total.webp'

/**
 * Catálogo do Livro de Conquistas. As regras de cada uma são calculadas no
 * banco (função get_achievements); aqui ficam só os textos, a imagem da
 * medalha e a cor de apoio (fundo do detalhe, barra de progresso). A chave (key) é a mesma que o banco devolve.
 */
export type AchievementKey =
  | 'first_together'
  | 'in_sync'
  | 'effective_nudge'
  | 'goal_reached'
  | 'grudados_no_ritmo'
  | 'fim_de_semana_a_dois'
  | 'salva_vidas'
  | 'estreia_na_arena'
  | 'vitoria_na_arena'
  | 'virada_epica'
  | 'no_limite'
  | 'invictos'
  | 'rivalidade_saudavel'
  | 'first_step'
  | 'streak_7'
  | 'streak_30'
  | 'day_off'
  | 'beast_mode'
  | 'versatile'
  | 'early_bird'
  | 'focus'
  | 'coruja_academia'
  | 'dobradinha'
  | 'tanque_cheio'
  | 'disciplina_balanca'
  | 'fim_de_semana_ativo'
  | 'clube_50'
  | 'de_volta_ao_jogo'

/**
 * Seção do Livro. couple e duel = uma conquista só para o casal;
 * individual = cada um tem a sua.
 */
export type AchievementScope = 'couple' | 'duel' | 'individual'

export type AchievementTone = 'coral' | 'teal' | 'purple' | 'gold'

export type AchievementDefinition = {
  key: AchievementKey
  scope: AchievementScope
  name: string
  /** O que precisa fazer (aparece no detalhe e na comemoração). */
  requirement: string
  /** Frase motivacional do card de detalhe. */
  phrase: string
  /** URL da medalha 3D (WebP). Bloqueada = a mesma imagem com filtro cinza. */
  image: string
  tone: AchievementTone
  /** Unidade da mini barra de progresso (ex.: "3/7 dias"). */
  unit?: string
  /** Soma todos os desafios, em vez de recomeçar a cada um. */
  isLifetime?: boolean
  /** Só o dono vê: nem o parceiro sabe do progresso (o banco também não devolve). */
  isPrivate?: boolean
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  // Conquistas do casal
  {
    key: 'first_together',
    scope: 'couple',
    name: 'Primeiro Treino Juntos',
    requirement: 'Façam o primeiro check-in marcado como "Treinamos juntos".',
    phrase: 'Suar junto aproxima. Esse foi só o primeiro de muitos!',
    image: casalTreinoJuntos,
    tone: 'purple',
  },
  {
    key: 'in_sync',
    scope: 'couple',
    name: 'Sintonia Fina',
    requirement: 'Os dois treinam no mesmo dia, 7 vezes no desafio.',
    phrase: 'Quando um vai, o outro vai junto. Isso é parceria de verdade.',
    image: casalSintoniaFina,
    tone: 'teal',
    unit: 'dias',
  },
  {
    key: 'effective_nudge',
    scope: 'couple',
    name: 'Cutucada Eficaz',
    requirement: 'Mande uma cutucada e o parceiro treina no mesmo dia, depois dela.',
    phrase: 'Às vezes, tudo o que a gente precisa é de um empurrãozinho.',
    image: casalCutucadaEficaz,
    tone: 'coral',
  },
  {
    key: 'goal_reached',
    scope: 'couple',
    name: 'Meta Batida',
    requirement: 'Atinjam 100% da Meta Cooperativa do desafio.',
    phrase: 'Objetivo cumprido lado a lado. Hora de aproveitar o prêmio!',
    image: casalMetaBatida,
    tone: 'gold',
    unit: 'pts',
  },
  {
    key: 'grudados_no_ritmo',
    scope: 'couple',
    name: 'Grudados no Ritmo',
    requirement: 'Os dois treinam no mesmo dia por 30 dias seguidos.',
    phrase: 'Um mês inteiro lado a lado. Ninguém segura essa dupla!',
    image: casalGrudadosNoRitmo,
    tone: 'coral',
    unit: 'dias',
  },
  {
    key: 'fim_de_semana_a_dois',
    scope: 'couple',
    name: 'Final de Semana a Dois',
    requirement: 'Os dois treinam no sábado e no domingo do mesmo fim de semana.',
    phrase: 'Programa de casal: tênis no pé e um fim de semana inteiro juntos.',
    image: casalFimDeSemanaADois,
    tone: 'purple',
  },
  {
    key: 'salva_vidas',
    scope: 'couple',
    name: 'Salva-Vidas',
    requirement: 'Completem a dupla do dia (os dois treinaram) depois das 21h.',
    phrase: 'Aos 45 do segundo tempo, a dupla salvou o dia!',
    image: casalSalvaVidas,
    tone: 'coral',
  },

  // Conquistas de duelo: do casal, somando todos os Duelos entre Casais
  {
    key: 'estreia_na_arena',
    scope: 'duel',
    name: 'Estreia na Arena',
    requirement: 'Façam o primeiro check-in em um Duelo entre Casais.',
    phrase: 'Vocês entraram na arena. Daqui para a frente, é só história para contar!',
    image: dueloEstreiaNaArena,
    tone: 'gold',
    isLifetime: true,
  },
  {
    key: 'vitoria_na_arena',
    scope: 'duel',
    name: 'Vitória na Arena',
    requirement: 'Vençam um Duelo entre Casais.',
    phrase: 'O troféu é de vocês. Que dupla!',
    image: dueloVitoriaNaArena,
    tone: 'purple',
    isLifetime: true,
  },
  {
    key: 'virada_epica',
    scope: 'duel',
    name: 'Virada Épica',
    requirement: 'Vençam um duelo depois de terminar uma semana atrás no placar.',
    phrase: 'Quem acredita até o fim escreve as melhores histórias.',
    image: dueloViradaEpica,
    tone: 'coral',
    isLifetime: true,
  },
  {
    key: 'no_limite',
    scope: 'duel',
    name: 'No Limite',
    requirement: 'Vençam um duelo por menos de 10 pontos de diferença.',
    phrase: 'Foi no detalhe! Cada treino contou.',
    image: dueloNoLimite,
    tone: 'teal',
    isLifetime: true,
  },
  {
    key: 'invictos',
    scope: 'duel',
    name: 'Invictos',
    requirement: 'Vençam um duelo com os dois treinando em todos os dias.',
    phrase: 'Nenhum dia em branco. Dupla impecável do começo ao fim!',
    image: dueloInvictos,
    tone: 'teal',
    isLifetime: true,
  },
  {
    key: 'rivalidade_saudavel',
    scope: 'duel',
    name: 'Rivalidade Saudável',
    requirement: 'Concluam 3 Duelos entre Casais, com qualquer resultado.',
    phrase: 'Competir com amigos deixa todo mundo mais forte.',
    image: dueloRivalidadeSaudavel,
    tone: 'gold',
    unit: 'duelos',
    isLifetime: true,
  },

  // Individuais
  {
    key: 'first_step',
    scope: 'individual',
    name: 'Primeiro Passo',
    requirement: 'Publique o seu primeiro check-in de atividade.',
    phrase: 'Toda jornada começa com um passo. O seu já foi dado!',
    image: indivPrimeiroPasso,
    tone: 'teal',
  },
  {
    key: 'streak_7',
    scope: 'individual',
    name: 'Fogo no Parquinho',
    requirement: 'Chegue a uma sequência de 7 dias seguidos (treino ou Day Off).',
    phrase: 'Uma semana inteira sem falhar. O foguinho está aceso!',
    image: indivFogoNoParquinho,
    tone: 'coral',
    unit: 'dias',
  },
  {
    key: 'streak_30',
    scope: 'individual',
    name: 'Imparável',
    requirement: 'Chegue a uma sequência de 30 dias seguidos (treino ou Day Off).',
    phrase: 'Um mês sem parar. Isso já virou estilo de vida!',
    image: indivImparavel,
    tone: 'gold',
    unit: 'dias',
  },
  {
    key: 'day_off',
    scope: 'individual',
    name: 'Descanso Merecido',
    requirement: 'Use uma carta de imunidade (Day Off).',
    phrase: 'Descansar também faz parte do treino. Recarregue e volte com tudo!',
    image: indivDescansoMerecido,
    tone: 'teal',
  },
  {
    key: 'beast_mode',
    scope: 'individual',
    name: 'Modo Fera',
    requirement: 'Registre 5 treinos com esforço máximo (5 de 5).',
    phrase: 'Você deixou tudo no treino. Respeita a fera!',
    image: indivModoFera,
    tone: 'coral',
    unit: 'treinos',
  },
  {
    key: 'versatile',
    scope: 'individual',
    name: 'Polivalente',
    requirement: 'Treine 3 modalidades diferentes no desafio.',
    phrase: 'Variar o treino deixa o corpo esperto. Mandou bem!',
    image: indivPolivalente,
    tone: 'purple',
    unit: 'modalidades',
  },
  {
    key: 'early_bird',
    scope: 'individual',
    name: 'Madrugador',
    requirement: 'Registre um treino entre 4h e 7h da manhã.',
    phrase: 'Enquanto o mundo dormia, você já estava treinando!',
    image: indivMadrugador,
    tone: 'gold',
  },
  {
    key: 'focus',
    scope: 'individual',
    name: 'Foco Total',
    requirement: 'Faça 10 check-ins de hábitos (atividades que não contam como treino).',
    phrase: 'Os pequenos hábitos de todo dia são os que mudam tudo.',
    image: indivFocoTotal,
    tone: 'purple',
    unit: 'hábitos',
  },
  {
    key: 'coruja_academia',
    scope: 'individual',
    name: 'Coruja da Academia',
    requirement: 'Registre um treino depois das 20h.',
    phrase: 'A noite é uma criança, e você já treinou!',
    image: indivCorujaAcademia,
    tone: 'teal',
  },
  {
    key: 'dobradinha',
    scope: 'individual',
    name: 'Dobradinha',
    requirement: 'Registre 2 treinos no mesmo dia.',
    phrase: 'Um treino é bom, dois é dobradinha!',
    image: indivDobradinha,
    tone: 'gold',
  },
  {
    key: 'tanque_cheio',
    scope: 'individual',
    name: 'Tanque Cheio',
    requirement: 'Bata a sua Meta de Água por 7 dias seguidos.',
    phrase: 'Uma semana hidratada do começo ao fim. O corpo agradece!',
    image: indivTanqueCheio,
    tone: 'teal',
    unit: 'dias',
  },
  {
    key: 'disciplina_balanca',
    scope: 'individual',
    name: 'Disciplina na Balança',
    requirement: 'Registre o peso da semana por 4 semanas seguidas.',
    phrase: 'O que vale aqui é a constância, não o número.',
    image: indivDisciplinaBalanca,
    tone: 'purple',
    unit: 'semanas',
    isPrivate: true,
  },
  {
    key: 'fim_de_semana_ativo',
    scope: 'individual',
    name: 'Fim de Semana Ativo',
    requirement: 'Treine no sábado e no domingo do mesmo fim de semana.',
    phrase: 'Descansar? Só depois do treino. Que fim de semana!',
    image: indivFimDeSemanaAtivo,
    tone: 'coral',
  },
  {
    key: 'clube_50',
    scope: 'individual',
    name: 'Clube dos 50',
    requirement: 'Some 50 treinos registrados, contando todos os seus desafios.',
    phrase: 'Cinquenta treinos! Agora você é do clube de quem não para.',
    image: indivClube50,
    tone: 'gold',
    unit: 'treinos',
    isLifetime: true,
  },
  {
    key: 'de_volta_ao_jogo',
    scope: 'individual',
    name: 'De Volta ao Jogo',
    requirement: 'Faça um check-in depois de 5 dias seguidos sem nenhum.',
    phrase: 'Pausas acontecem. O que conta é voltar, e você voltou!',
    image: indivDeVoltaAoJogo,
    tone: 'coral',
  },
]
