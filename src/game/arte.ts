// Sprites ilustrados do mapa (SVG em public/arte/mapa/), carregados uma vez.
// Cada sprite tem tamanho e "pé" (âncora no chão) em tiles, para o render
// posicionar tudo pela base e ordenar por profundidade.

const SPRITES = {
  "arvore-redonda": { w: 1.7, h: 2, ax: 0.85, ay: 1.88 },
  "arvore-alta": { w: 1.3, h: 2.2, ax: 0.65, ay: 2.08 },
  "arvore-florida": { w: 1.7, h: 2, ax: 0.85, ay: 1.88 },
  moita: { w: 1.1, h: 0.8, ax: 0.56, ay: 0.72 },
  "moita-flor": { w: 1.1, h: 0.8, ax: 0.56, ay: 0.72 },
  pedra: { w: 1.1, h: 0.84, ax: 0.56, ay: 0.74 },
  sede: { w: 4.4, h: 3.4, ax: 2.2, ay: 3.12 },
  plataforma: { w: 1.3, h: 1.6, ax: 0.65, ay: 1.5 },
  comedouro: { w: 1, h: 1.4, ax: 0.5, ay: 1.32 },
  bebedouro: { w: 1, h: 1.5, ax: 0.38, ay: 1.42 },
  hide: { w: 1.4, h: 1.4, ax: 0.7, ay: 1.28 },
  marcador: { w: 0.6, h: 0.9, ax: 0.3, ay: 0.85 },
} as const;

export type NomeSprite = keyof typeof SPRITES;

const imagens = new Map<NomeSprite, HTMLImageElement>();
let carregando: Promise<void> | null = null;

/** Carrega todos os sprites (uma vez só). Sprite que falhar fica de fora (o render tem plano B). */
export function carregarArte(): Promise<void> {
  carregando ??= Promise.all(
    (Object.keys(SPRITES) as NomeSprite[]).map(async (nome) => {
      const img = new Image();
      img.src = `/arte/mapa/${nome}.svg`;
      try {
        await img.decode();
        imagens.set(nome, img);
      } catch {
        // sem o arquivo: o render desenha uma forma simples no lugar
      }
    }),
  ).then(() => undefined);
  return carregando;
}

/**
 * Desenha o sprite com o pé em (x, y) px, para um tile de `t` px.
 * Retorna false se o sprite não carregou.
 */
export function desenharSprite(
  ctx: CanvasRenderingContext2D,
  nome: NomeSprite,
  x: number,
  y: number,
  t: number,
  escala = 1,
  espelhar = false,
): boolean {
  const img = imagens.get(nome);
  if (!img) return false;
  const s = SPRITES[nome];
  const k = t * escala;
  ctx.save();
  ctx.translate(x, y);
  if (espelhar) ctx.scale(-1, 1);
  ctx.drawImage(img, -s.ax * k, -s.ay * k, s.w * k, s.h * k);
  ctx.restore();
  return true;
}
