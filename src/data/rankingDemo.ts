// Ranking de DEMONSTRAÇÃO: apelidos fictícios, sem backend (HU 10).
// O jogador entra com o melhor passeio da sessão (`recorde` na store).
import type { Recorde } from "./types";

export type LinhaRanking = Recorde & {
  apelido: string;
  /** Linha do jogador deste aparelho. */
  jogador?: boolean;
};

export const rankingDemo: readonly LinhaRanking[] = [
  { apelido: "Sabiá Cantor", aves: 9, pontos: 145 },
  { apelido: "Coruja Curiosa", aves: 7, pontos: 120 },
  { apelido: "Pica-pau Feliz", aves: 6, pontos: 95 },
  { apelido: "Garça Azul", aves: 5, pontos: 80 },
  { apelido: "Bem-te-vi Atento", aves: 4, pontos: 55 },
  { apelido: "Tucano Explorador", aves: 3, pontos: 45 },
  { apelido: "Beija-flor Ligeiro", aves: 2, pontos: 25 },
];

/** Mais aves primeiro; no empate, mais pontos; no empate total, o jogador fica à frente. */
export function ordenarRanking(linhas: readonly LinhaRanking[]): LinhaRanking[] {
  return [...linhas].sort(
    (a, b) => b.aves - a.aves || b.pontos - a.pontos || Number(b.jogador ?? false) - Number(a.jogador ?? false),
  );
}
