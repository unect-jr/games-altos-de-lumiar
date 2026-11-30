// Encontros do Passeio: sorteio da ave do ponto pela raridade (sem React).
// Só acontecem nos pontos de observação (fase 5).
import { avesDoPonto } from "../data/sites";
import type { Ave, PontoObservacao, Raridade } from "../data/types";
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
