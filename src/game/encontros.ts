// Encontros do Passeio: sorteio da ave do ponto pela raridade (sem React).
// Só acontecem nos pontos de observação.
import { avesDoPonto } from "../data/sites";
import type { Ave, PontoObservacao, Raridade, TipoPonto } from "../data/types";
import type { Rng } from "../quiz/montarRodada";

/** Peso no sorteio: comum aparece mais que incomum, que aparece mais que rara. */
export const PESO_RARIDADE: Record<Raridade, number> = {
  comum: 6,
  incomum: 3,
  rara: 1,
};

/** Sorteia uma ave do ponto de observação, ponderada pela raridade. */
export function sortearAveDoPonto(
  ponto: PontoObservacao,
  evitarId: string | null,
  rng: Rng = Math.random,
): Ave | null {
  return sortearPonderado(avesDoPonto(ponto), evitarId, rng);
}

/** Sorteio com peso pela raridade; evita repetir `evitarId` se houver outra opção. */
export function sortearPonderado(todas: Ave[], evitarId: string | null, rng: Rng = Math.random): Ave | null {
  const candidatas = todas.length > 1 ? todas.filter((ave) => ave.id !== evitarId) : todas;
  const total = candidatas.reduce((soma, ave) => soma + PESO_RARIDADE[ave.raridade], 0);
  let sorteio = rng() * total;
  for (const ave of candidatas) {
    sorteio -= PESO_RARIDADE[ave.raridade];
    if (sorteio < 0) return ave;
  }
  return candidatas[candidatas.length - 1] ?? null;
}

/** Chance de aparecer ave ao parar no ponto (comedouro e bebedouro atraem mais). */
export const CHANCE_AVE: Record<TipoPonto, number> = {
  comedouro: 0.8,
  bebedouro: 0.8,
  plataforma: 0.5,
  hide: 0.5,
  deck: 0.5,
};

/** Depois de tantos pontos seguidos sem ave, a próxima parada tem ave garantida. */
export const GARANTIA_APOS = 2;

/** Memória dos avistamentos no passeio (sobrevive à troca de nível). */
export type ControleEncontros = {
  /** Paradas seguidas em pontos sem ave. */
  semAve: number;
  /** Última ave de cada ponto (id do ponto → id da ave), para não repetir em seguida. */
  ultimaDoPonto: Record<string, string>;
  /** Código do ponto onde já houve sorteio nesta parada ("" = nenhum). */
  sorteadoEm: string;
};

export function criarControleEncontros(): ControleEncontros {
  return { semAve: 0, ultimaDoPonto: {}, sorteadoEm: "" };
}

/** Sorteia se aparece ave ao parar no ponto e qual. Atualiza o controle. */
export function sortearEncontro(
  ponto: PontoObservacao,
  controle: ControleEncontros,
  rng: Rng = Math.random,
): Ave | null {
  const garantida = controle.semAve >= GARANTIA_APOS;
  const ave = garantida || rng() < CHANCE_AVE[ponto.tipo]
    ? sortearAveDoPonto(ponto, controle.ultimaDoPonto[ponto.id] ?? null, rng)
    : null;
  if (!ave) {
    controle.semAve++;
    return null;
  }
  controle.semAve = 0;
  controle.ultimaDoPonto[ponto.id] = ave.id;
  return ave;
}
