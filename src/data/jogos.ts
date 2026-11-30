// Atividades do menu do site (v2): Passeio em destaque, depois Álbum e Ranking,
// e os jogos da v1 como "Treinos".
export type JogoId = "passeio" | "album" | "ranking" | "silhueta" | "canto";

export type Jogo = {
  id: JogoId;
  rota: string;
  titulo: string;
  descricao: string;
  /** Cor de acento do cartão (token de cor do @theme). */
  cor: "saira" | "sabia" | "folha" | "terracota" | "madeira";
};

export const passeio: Jogo = {
  id: "passeio",
  rota: "/passeio",
  titulo: "Passeio",
  descricao: "Ande pelas trilhas e encontre aves",
  cor: "folha",
};

export const atividades: Jogo[] = [
  {
    id: "album",
    rota: "/album",
    titulo: "Álbum",
    descricao: "As aves que você achou",
    cor: "terracota",
  },
  {
    id: "ranking",
    rota: "/ranking",
    titulo: "Ranking",
    descricao: "Veja quem achou mais aves",
    cor: "madeira",
  },
];

export const treinos: Jogo[] = [
  {
    id: "silhueta",
    rota: "/silhueta",
    titulo: "Silhueta",
    descricao: "Descubra a ave pela sombra",
    cor: "saira",
  },
  {
    id: "canto",
    rota: "/canto",
    titulo: "Canto",
    descricao: "Quem está cantando?",
    cor: "sabia",
  },
];
