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

/**
 * Quem narra. Enquanto o cliente não envia a arte do Peter / Araçarinho,
 * aparece um guia genérico desenhado por código. `imagem` aceita um webp de
 * `public/marca/` (ex.: "/marca/peter.webp").
 */
export const narrador: { nome: string; imagem: string | null } = {
  nome: "Guia",
  imagem: null,
};

/**
 * Texto de cada fala (aparece no balão, com ou sem áudio).
 * Provisório: trocar pelo roteiro do cliente. Nada de fatos sobre aves aqui.
 */
export const falas: Record<MomentoNarracao, string> = {
  boasVindas: "Que bom ter você aqui! Vamos descobrir as aves do lodge?",
  passeio: "Toque na trilha para andar. Fique de olho nos pontos de observação!",
  aveAvistada: "Psiu! Tem uma ave por perto. Pegue o binóculo!",
  acertou: "Isso aí! Mais uma ave no seu álbum.",
  fimPasseio: "Que passeio bonito! Veja quantas aves você encontrou.",
};
