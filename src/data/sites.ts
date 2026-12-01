// Sites do lodge e pontos de observação. Conteúdo é dado: nomes provisórios
// (ver docs/frontend.md §5) até o cliente enviar os reais.
import { aves } from "./aves";
import type { Ave, PontoObservacao, Site } from "./types";

export const SITE_PADRAO = "refugio";

export const sites: Site[] = [
  { id: "ninho", nome: "Ninho das Aves", jogavel: false, foto: null, arte: "/arte/sites/ninho.svg", pontos: [] },
  { id: "recanto", nome: "Recanto das Aves", jogavel: false, foto: null, arte: "/arte/sites/recanto.svg", pontos: [] },
  {
    id: "refugio",
    nome: "Refúgio das Aves",
    jogavel: true,
    foto: "/lodge/lodge-1.webp",
    arte: "/arte/sites/refugio.svg",
    pontos: [
      { id: "plataforma-mata", codigo: "1", tipo: "plataforma", nome: "Plataforma da Mata", habitats: ["mata"] },
      { id: "hide-mata", codigo: "2", tipo: "hide", nome: "Hide da Mata", habitats: ["mata"] },
      { id: "comedouro-sede", codigo: "3", tipo: "comedouro", nome: "Comedouro da Sede", habitats: ["comedouro", "jardim"] },
      { id: "bebedouro-beija-flores", codigo: "4", tipo: "bebedouro", nome: "Bebedouro dos Beija-flores", habitats: ["jardim", "comedouro"] },
      { id: "deck-lago", codigo: "5", tipo: "deck", nome: "Deck do Lago", habitats: ["agua"] },
      { id: "hide-rio", codigo: "6", tipo: "hide", nome: "Hide do Rio", habitats: ["agua", "mata"] },
      { id: "mirante-campo", codigo: "7", tipo: "plataforma", nome: "Mirante do Campo", habitats: ["campo"] },
    ],
  },
];

const porId = new Map(sites.map((site) => [site.id, site]));

export function getSite(id: string): Site {
  const site = porId.get(id);
  if (!site) throw new Error(`Site desconhecido: ${id}`);
  return site;
}

export function siteExiste(id: string): boolean {
  return porId.has(id);
}

/** Ponto do site pelo dígito da matriz do mapa. */
export function pontoPorCodigo(site: Site, codigo: string): PontoObservacao | undefined {
  return site.pontos.find((ponto) => ponto.codigo === codigo);
}

/** Aves que podem aparecer no ponto: algum habitat em comum. */
export function avesDoPonto(ponto: PontoObservacao): Ave[] {
  return aves.filter((ave) => ave.habitats.some((habitat) => ponto.habitats.includes(habitat)));
}

/** Aves do site: juntando as de todos os pontos (ordem do catálogo). */
export function avesDoSite(site: Site): Ave[] {
  return aves.filter((ave) => site.pontos.some((ponto) => avesDoPonto(ponto).includes(ave)));
}
