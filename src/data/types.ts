// Tipos de domínio. Sem enum: só union types.

export type Habitat = "jardim" | "mata" | "agua" | "campo" | "comedouro";
export type Raridade = "comum" | "incomum" | "rara";
export type Dificuldade = "facil" | "medio" | "dificil";
export type JogoQuiz = "silhueta" | "canto";

export type Credito = {
  tipo: "canto" | "foto" | "silhueta";
  autor: string;
  licenca: string;
  /** URL ou referência (para sons: número/URL do XC). */
  fonte: string;
};

/** Caminhos em `public/`. `null` = arquivo ainda não existe (usa placeholder). */
export type Midia = {
  silhueta: string | null;
  foto: string | null;
  canto: string | null;
  creditos: Credito[];
};

export type Ave = {
  id: string;
  slug: string;
  nomePopular: string;
  nomeCientifico: string;
  /** `null` até ser validada com o guia do lodge. */
  familia: string | null;
  habitats: Habitat[];
  raridade: Raridade;
  /** Ids de aves parecidas (distratores do nível Difícil). */
  semelhantes: string[];
  curiosidade: string;
  midia: Midia;
};

export type Progresso = {
  /** id da ave → data da descoberta (ISO). */
  descobertas: Record<string, string>;
  pontuacao: number;
  melhorSequencia: number;
  dificuldade: Dificuldade;
  somLigado: boolean;
};

// ---- v2: sites, pontos de observação, perfil e partida ----

export type Publico = "crianca" | "adulto";

/** Perfil fica só no aparelho. Apelido é opcional (sem dado pessoal). */
export type Perfil = {
  apelido: string | null;
  publico: Publico;
};

export type TipoPonto = "plataforma" | "comedouro" | "bebedouro" | "hide" | "deck";

export type PontoObservacao = {
  id: string;
  /** Dígito que marca o ponto na matriz do mapa (`game/map.ts`). */
  codigo: string;
  tipo: TipoPonto;
  /** Nome provisório até o cliente enviar os nomes reais. */
  nome: string;
  habitats: Habitat[];
};

export type Site = {
  id: string;
  nome: string;
  /** Só um site é jogável no protótipo; os outros mostram "Em breve". */
  jogavel: boolean;
  /** Foto do lodge em `public/lodge/` (`null` = fundo verde). */
  foto: string | null;
  /** Ilustração cartoon do site em `public/arte/sites/` (fundo do cartão). */
  arte: string;
  pontos: PontoObservacao[];
};

/** Passeio em andamento. */
export type Partida = {
  siteId: string;
  /** Ids das aves identificadas neste passeio (sem repetição). */
  avesIdentificadas: string[];
  /** Ids dos pontos visitados neste passeio (sem repetição). */
  pontosVisitados: string[];
  pontos: number;
  melhorSequencia: number;
  /** Conquistas ganhas neste passeio (para o resumo). */
  conquistas: string[];
};

/** Melhor passeio encerrado nesta sessão: a linha do jogador no ranking. */
export type Recorde = {
  aves: number;
  pontos: number;
};

export type Pergunta = {
  aveId: string;
  /** Ids das opções, já embaralhadas (inclui a resposta). */
  opcoes: string[];
  respostaId: string;
};

export type Rodada = {
  jogo: JogoQuiz;
  dificuldade: Dificuldade;
  perguntas: Pergunta[];
};
