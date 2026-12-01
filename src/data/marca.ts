// Identidade do cliente (fase 8). Tudo `null` até o cliente enviar os arquivos.
// Os arquivos vão em `public/marca/audio/`; troque `null` pelo caminho (ex.: "/marca/audio/musica.mp3").

/** Momentos do jogo em que o Peter pode narrar. */
export type MomentoNarracao = "boasVindas" | "passeio" | "aveAvistada" | "acertou" | "fimPasseio";

export type TrilhaSonora = {
  /** Música de fundo, tocada em loop depois do "Toque para começar". */
  musica: string | null;
  /** Uma fala por momento; momento sem arquivo fica em silêncio. */
  narracao: Record<MomentoNarracao, string | null>;
};

export const trilhaSonora: TrilhaSonora = {
  musica: null,
  narracao: {
    boasVindas: null,
    passeio: null,
    aveAvistada: null,
    acertou: null,
    fimPasseio: null,
  },
};

export const temMusica = trilhaSonora.musica !== null;
export const temNarracao = Object.values(trilhaSonora.narracao).some((src) => src !== null);
