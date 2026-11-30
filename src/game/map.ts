// Mapa demonstrativo do Refúgio das Aves (docs/frontend.md §5), em dados.
// Só trilha, ponte, início e pontos de observação são andáveis.

export type TileTipo =
  | "arvore"
  | "mata"
  | "lago"
  | "rio"
  | "pedra"
  | "sede"
  | "grama"
  | "jardim"
  | "campo"
  | "trilha"
  | "ponte"
  | "inicio"
  | "ponto";

type InfoTile = {
  tipo: TileTipo;
  andavel: boolean;
  /** Dígito do ponto de observação (só em tiles `ponto`). */
  codigo?: string;
};

const LEGENDA: Record<string, InfoTile> = {
  T: { tipo: "arvore", andavel: false },
  m: { tipo: "mata", andavel: false },
  "~": { tipo: "lago", andavel: false },
  r: { tipo: "rio", andavel: false },
  R: { tipo: "pedra", andavel: false },
  H: { tipo: "sede", andavel: false },
  ".": { tipo: "grama", andavel: false },
  j: { tipo: "jardim", andavel: false },
  g: { tipo: "campo", andavel: false },
  ",": { tipo: "trilha", andavel: true },
  "=": { tipo: "ponte", andavel: true },
  S: { tipo: "inicio", andavel: true },
};

// Matriz da seção 5, usada como está.
const MATRIZ = [
  "TTTTTTTTTTTTTTTTTTTTTTTT",
  "TmmmmmmmmTTmmmmmmmmmmmmT",
  "Tmmmmm1,,,,,,,,,,2mmmmmT",
  "Tmmmmm,mmmmmmmmmm,mmmggT",
  "T~~~mm,mmmmmmmmmm,gggggT",
  "T~~~~~,..........,gggggT",
  "T~~~~5,....HHHH..3gggggT",
  "T~~~~~,....HHHH..,gggggT",
  "T~~~~~,,,,,,S,,,,,jjjjjT",
  "T.rr..,.....,....4jjjjjT",
  "T.rr..,.....,.......jjjT",
  "T.rr..,,,,,,,,,,,,,,,.gT",
  "T6==,,,.......7ggggggggT",
  "T.rrR.....mmmm....gggggT",
  "TTrrTTTTmmmmmmTTTTTTTTTT",
  "TTrrTTTTTTTTTTTTTTTTTTTT",
];

export const MAPA_LARGURA = MATRIZ[0].length;
export const MAPA_ALTURA = MATRIZ.length;

const tiles: InfoTile[][] = MATRIZ.map((linha) =>
  [...linha].map((simbolo) => {
    if (/^[1-9]$/.test(simbolo)) return { tipo: "ponto", andavel: true, codigo: simbolo };
    const info = LEGENDA[simbolo];
    if (!info) throw new Error(`Símbolo desconhecido no mapa: "${simbolo}"`);
    return info;
  }),
);

/** Info do tile; fora do mapa conta como árvore (bloqueado). */
export function infoEm(x: number, y: number): InfoTile {
  return tiles[y]?.[x] ?? LEGENDA.T;
}

export function tileEm(x: number, y: number): TileTipo {
  return infoEm(x, y).tipo;
}

export function podeAndar(x: number, y: number): boolean {
  return infoEm(x, y).andavel;
}

/** Dígito do ponto de observação no tile, se houver. */
export function codigoEm(x: number, y: number): string | undefined {
  return infoEm(x, y).codigo;
}

function acharInicio(): { x: number; y: number } {
  for (let y = 0; y < MAPA_ALTURA; y++) {
    const x = MATRIZ[y].indexOf("S");
    if (x >= 0) return { x, y };
  }
  throw new Error("Mapa sem início (S)");
}

export const INICIO = acharInicio();
