// Conquistas simples do Passeio (HU 10). Lógica pura, sem React.
import { getAve } from "../data/aves";
import { avesDoSite } from "../data/sites";
import type { Partida, Site } from "../data/types";

export type Conquista = {
  id: string;
  nome: string;
  /** O que fazer para ganhar (frase curta para crianças). */
  descricao: string;
};

type Contexto = {
  site: Site;
  partida: Partida;
  /** Álbum: id da ave → data da descoberta. */
  descobertas: Record<string, string>;
};

type Regra = Conquista & { ganhou: (ctx: Contexto) => boolean };

const REGRAS: readonly Regra[] = [
  {
    id: "primeira-ave",
    nome: "Primeira ave",
    descricao: "Identifique sua primeira ave no passeio.",
    ganhou: ({ partida }) => partida.avesIdentificadas.length >= 1,
  },
  {
    id: "tres-pontos",
    nome: "Explorador",
    descricao: "Visite 3 pontos de observação.",
    ganhou: ({ partida }) => partida.pontosVisitados.length >= 3,
  },
  {
    id: "primeira-rara",
    nome: "Olho de águia",
    descricao: "Identifique uma ave rara.",
    ganhou: ({ partida }) => partida.avesIdentificadas.some((id) => getAve(id).raridade === "rara"),
  },
  {
    id: "cinco-aves",
    nome: "Passeio cheio",
    descricao: "Identifique 5 aves num só passeio.",
    ganhou: ({ partida }) => partida.avesIdentificadas.length >= 5,
  },
  {
    id: "aves-da-agua",
    nome: "Amigo da água",
    descricao: "Tenha no álbum todas as aves da água do site.",
    ganhou: ({ site, descobertas }) => {
      const daAgua = avesDoSite(site).filter((ave) => ave.habitats.includes("agua"));
      return daAgua.length > 0 && daAgua.every((ave) => ave.id in descobertas);
    },
  },
  {
    id: "todos-os-pontos",
    nome: "Volta completa",
    descricao: "Visite todos os pontos do site num passeio.",
    ganhou: ({ site, partida }) =>
      site.pontos.length > 0 && site.pontos.every((ponto) => partida.pontosVisitados.includes(ponto.id)),
  },
];

export const conquistas: readonly Conquista[] = REGRAS.map(({ id, nome, descricao }) => ({ id, nome, descricao }));

const porId = new Map(conquistas.map((c) => [c.id, c]));

export function getConquista(id: string): Conquista | undefined {
  return porId.get(id);
}

/** Ids das conquistas cumpridas agora e que ainda não estão em `jaGanhas`. */
export function conquistasNovas(ctx: Contexto, jaGanhas: readonly string[]): string[] {
  return REGRAS.filter((regra) => !jaGanhas.includes(regra.id) && regra.ganhou(ctx)).map((regra) => regra.id);
}
