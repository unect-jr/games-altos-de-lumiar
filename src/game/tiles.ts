// Mapa ilustrado: o chão é desenhado por código com formas orgânicas (trilha
// contínua, lago com margem de areia, campo, jardim) e os objetos vêm dos
// sprites SVG de public/arte/mapa, ordenados pela base para dar profundidade.
// O mapa inteiro é pré-renderizado uma vez num canvas fora da tela; o loop só
// copia o recorte da câmera.
import type { TipoPonto } from "../data/types";
import { desenharSprite, type NomeSprite } from "./arte";
import { codigoEm, MAPA_ALTURA, MAPA_LARGURA, podeAndar, tileEm, type TileTipo } from "./map";
import type { Paleta } from "./paleta";

type Ctx = CanvasRenderingContext2D;

/** Ruído determinístico 0..1 por tile (variações sem sortear a cada desenho). */
function ruido(x: number, y: number, semente: number): number {
  let h = (x * 374761393 + y * 668265263 + semente * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function circulo(ctx: Ctx, cx: number, cy: number, r: number, cor: string) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

function elipse(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, cor: string) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

const ehLago = (tipo: TileTipo) => tipo === "lago";
const ehRio = (tipo: TileTipo) => tipo === "rio" || tipo === "ponte";
const ehAgua = (tipo: TileTipo) => ehLago(tipo) || ehRio(tipo);
const ehTrilha = (tipo: TileTipo) => tipo === "trilha" || tipo === "inicio" || tipo === "ponto";
const ligaTrilha = (tipo: TileTipo) => ehTrilha(tipo) || tipo === "ponte";
const ehMata = (tipo: TileTipo) => tipo === "mata" || tipo === "arvore";

type Filtro = (x: number, y: number) => boolean;
const porTipo =
  (teste: (tipo: TileTipo) => boolean): Filtro =>
  (x, y) =>
    teste(tileEm(x, y));

/**
 * Preenche a união dos tiles do filtro, inflada em `inflar` px, arredondando só
 * os cantos de fora. Tudo num caminho só, então as camadas se fundem.
 */
function regiao(ctx: Ctx, t: number, mesmo: Filtro, inflar: number, raio: number, cor: string) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) {
      if (!mesmo(x, y)) continue;
      const c = mesmo(x, y - 1);
      const b = mesmo(x, y + 1);
      const e = mesmo(x - 1, y);
      const d = mesmo(x + 1, y);
      const r = raio + inflar;
      ctx.roundRect(x * t - inflar, y * t - inflar, t + inflar * 2, t + inflar * 2, [
        !c && !e ? r : 0,
        !c && !d ? r : 0,
        !b && !d ? r : 0,
        !b && !e ? r : 0,
      ]);
    }
  }
  ctx.fill();
}

// ---------- Chão ----------

function grama(ctx: Ctx, p: Paleta, t: number) {
  ctx.fillStyle = p.grama;
  ctx.fillRect(0, 0, MAPA_LARGURA * t, MAPA_ALTURA * t);
  // Manchas claras e escuras para a grama não ficar chapada.
  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) {
      const a = ruido(x, y, 1);
      const cx = (x + ruido(x, y, 2)) * t;
      const cy = (y + ruido(x, y, 3)) * t;
      ctx.globalAlpha = 0.5;
      if (a < 0.35) elipse(ctx, cx, cy, t * (0.5 + a), t * (0.32 + a * 0.5), p.gramaEscura);
      else if (a > 0.7) elipse(ctx, cx, cy, t * (0.4 + (a - 0.7)), t * 0.28, p.gramaClara);
      ctx.globalAlpha = 1;
    }
  }
}

/** Tufinhos de capim em "v". */
function tufo(ctx: Ctx, x: number, y: number, s: number, cor: string) {
  ctx.strokeStyle = cor;
  ctx.lineWidth = s * 0.22;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - s * 0.5, y - s * 0.7);
  ctx.lineTo(x - s * 0.1, y);
  ctx.lineTo(x + s * 0.05, y - s);
  ctx.moveTo(x - s * 0.1, y);
  ctx.lineTo(x + s * 0.55, y - s * 0.6);
  ctx.stroke();
}

function florzinha(ctx: Ctx, p: Paleta, x: number, y: number, r: number, cor: string) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    circulo(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, cor);
  }
  circulo(ctx, x, y, r * 0.65, p.canario);
}

function detalhesDoChao(ctx: Ctx, p: Paleta, t: number) {
  const cores = [p.creme50, p.hortensiaLilas, p.canario, p.sabia];
  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) {
      const tipo = tileEm(x, y);
      const px = x * t;
      const py = y * t;
      if (tipo === "grama" || tipo === "campo") {
        const n = tipo === "campo" ? 4 : 2;
        for (let i = 0; i < n; i++) {
          const fx = px + ruido(x, y, 10 + i) * t * 0.8 + t * 0.1;
          const fy = py + ruido(x, y, 20 + i) * t * 0.7 + t * 0.25;
          tufo(ctx, fx, fy, t * (tipo === "campo" ? 0.2 : 0.14), tipo === "campo" ? p.campoEscuro : p.gramaEscura);
        }
        if (tipo === "grama" && ruido(x, y, 5) < 0.18) {
          florzinha(ctx, p, px + ruido(x, y, 6) * t, py + ruido(x, y, 7) * t, t * 0.04, cores[Math.floor(ruido(x, y, 8) * 2)]);
        }
      } else if (tipo === "jardim") {
        for (let i = 0; i < 3; i++) {
          const fx = px + ruido(x, y, 30 + i) * t;
          const fy = py + ruido(x, y, 40 + i) * t;
          florzinha(ctx, p, fx, fy, t * 0.05, cores[Math.floor(ruido(x, y, 50 + i) * cores.length)]);
        }
      }
    }
  }
}

function agua(ctx: Ctx, p: Paleta, t: number) {
  const molhado = porTipo(ehAgua);
  regiao(ctx, t, molhado, t * 0.17, t * 0.45, p.areia);
  regiao(ctx, t, molhado, t * 0.05, t * 0.45, p.tinta);
  regiao(ctx, t, molhado, 0, t * 0.45, p.agua);
  // Fundo mais escuro onde a água está cercada de água.
  const fundo: Filtro = (x, y) => molhado(x, y) && molhado(x - 1, y) && molhado(x + 1, y) && molhado(x, y - 1) && molhado(x, y + 1);
  regiao(ctx, t, fundo, -t * 0.12, t * 0.45, p.aguaFunda);

  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) {
      const tipo = tileEm(x, y);
      if (!ehAgua(tipo) || tipo === "ponte") continue;
      const px = x * t;
      const py = y * t;
      // Ondinhas claras.
      if (ruido(x, y, 60) < 0.55) {
        const ox = px + t * (0.2 + ruido(x, y, 61) * 0.4);
        const oy = py + t * (0.3 + ruido(x, y, 62) * 0.4);
        ctx.strokeStyle = p.aguaReflexo;
        ctx.lineWidth = t * 0.045;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.quadraticCurveTo(ox + t * 0.1, oy - t * 0.07, ox + t * 0.2, oy);
        ctx.quadraticCurveTo(ox + t * 0.3, oy + t * 0.07, ox + t * 0.4, oy);
        ctx.stroke();
      }
      // Vitórias-régias perto da margem do lago.
      const naMargem = !ehAgua(tileEm(x - 1, y)) || !ehAgua(tileEm(x, y + 1)) || !ehAgua(tileEm(x, y - 1));
      if (ehLago(tipo) && naMargem && ruido(x, y, 63) < 0.45) {
        const cx = px + t * (0.3 + ruido(x, y, 64) * 0.4);
        const cy = py + t * (0.3 + ruido(x, y, 65) * 0.4);
        const r = t * 0.14;
        ctx.fillStyle = p.tinta;
        ctx.beginPath();
        ctx.arc(cx, cy, r + t * 0.025, 0.35, Math.PI * 2 - 0.35);
        ctx.lineTo(cx, cy);
        ctx.fill();
        ctx.fillStyle = p.folha400;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0.4, Math.PI * 2 - 0.4);
        ctx.lineTo(cx, cy);
        ctx.fill();
        if (ruido(x, y, 66) < 0.4) circulo(ctx, cx - r * 0.3, cy - r * 0.3, r * 0.35, p.hortensiaLilas);
      }
    }
  }
}

/** Trilha de terra contínua: liga o centro de cada tile ao dos vizinhos. */
function trilha(ctx: Ctx, p: Paleta, t: number) {
  const camada = (largura: number, cor: string, raioPonto: number) => {
    ctx.strokeStyle = cor;
    ctx.fillStyle = cor;
    ctx.lineWidth = largura;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let y = 0; y < MAPA_ALTURA; y++) {
      for (let x = 0; x < MAPA_LARGURA; x++) {
        const tipo = tileEm(x, y);
        if (!ligaTrilha(tipo)) continue;
        const cx = (x + 0.5) * t;
        const cy = (y + 0.5) * t;
        if (ligaTrilha(tileEm(x + 1, y))) {
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + t, cy);
        }
        if (ligaTrilha(tileEm(x, y + 1))) {
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx, cy + t);
        }
      }
    }
    ctx.stroke();
    // Clareira redonda nos pontos e no início.
    for (let y = 0; y < MAPA_ALTURA; y++) {
      for (let x = 0; x < MAPA_LARGURA; x++) {
        const tipo = tileEm(x, y);
        const r = tipo === "ponto" || tipo === "inicio" ? raioPonto : ehTrilha(tipo) ? largura / 2 : 0;
        if (r > 0) circulo(ctx, (x + 0.5) * t, (y + 0.5) * t, r, cor);
      }
    }
  };
  camada(t * 0.68, p.trilhaEscura, t * 0.56);
  camada(t * 0.54, p.trilha, t * 0.48);

  // Pedrinhas e luz no meio do caminho.
  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) {
      if (!ehTrilha(tileEm(x, y))) continue;
      const cx = (x + 0.5) * t;
      const cy = (y + 0.5) * t;
      ctx.globalAlpha = 0.6;
      elipse(ctx, cx - t * 0.08, cy - t * 0.06, t * 0.16, t * 0.08, p.trilhaClara);
      ctx.globalAlpha = 1;
      for (let i = 0; i < 2; i++) {
        if (ruido(x, y, 70 + i) < 0.55) {
          elipse(
            ctx,
            cx + (ruido(x, y, 72 + i) - 0.5) * t * 0.4,
            cy + (ruido(x, y, 74 + i) - 0.5) * t * 0.4,
            t * 0.04,
            t * 0.028,
            p.trilhaEscura,
          );
        }
      }
    }
  }
}

/** Ponte de tábuas sobre o rio, em cada sequência de tiles de ponte. */
function pontes(ctx: Ctx, p: Paleta, t: number) {
  const visto = new Set<string>();
  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) {
      if (tileEm(x, y) !== "ponte" || visto.has(`${x},${y}`)) continue;
      const horizontal = tileEm(x + 1, y) === "ponte" || ligaTrilha(tileEm(x - 1, y));
      let n = 0;
      while (tileEm(x + (horizontal ? n : 0), y + (horizontal ? 0 : n)) === "ponte") {
        visto.add(`${x + (horizontal ? n : 0)},${y + (horizontal ? 0 : n)}`);
        n++;
      }
      ctx.save();
      // Desenha sempre na horizontal; a vertical é a mesma girada.
      if (horizontal) ctx.translate(x * t, y * t);
      else {
        ctx.translate((x + 1) * t, y * t);
        ctx.rotate(Math.PI / 2);
      }
      const x0 = -t * 0.22;
      const w = n * t + t * 0.44;
      const y0 = t * 0.14;
      const h = t * 0.72;
      const borda = t * 0.045;
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = p.mata950;
      ctx.fillRect(x0 + t * 0.06, y0 + h, w, t * 0.1);
      ctx.globalAlpha = 1;
      ctx.fillStyle = p.tinta;
      ctx.beginPath();
      ctx.roundRect(x0 - borda, y0 - borda, w + borda * 2, h + borda * 2, t * 0.08);
      ctx.fill();
      ctx.fillStyle = p.madeiraClara;
      ctx.fillRect(x0, y0, w, h);
      ctx.strokeStyle = p.madeira;
      ctx.lineWidth = t * 0.035;
      for (let i = 1; i < n * 5 + 2; i++) {
        const lx = x0 + (w * i) / (n * 5 + 2);
        ctx.beginPath();
        ctx.moveTo(lx, y0);
        ctx.lineTo(lx, y0 + h);
        ctx.stroke();
      }
      // Guarda-corpos com postes.
      for (const ly of [y0 + t * 0.02, y0 + h - t * 0.02]) {
        ctx.strokeStyle = p.tinta;
        ctx.lineWidth = t * 0.14;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x0, ly);
        ctx.lineTo(x0 + w, ly);
        ctx.stroke();
        ctx.strokeStyle = p.madeira;
        ctx.lineWidth = t * 0.07;
        ctx.stroke();
        for (let i = 0; i <= n; i++) {
          const px = x0 + (w * i) / n;
          circulo(ctx, px, ly, t * 0.08, p.tinta);
          circulo(ctx, px, ly, t * 0.05, p.madeiraEscura);
        }
      }
      ctx.restore();
    }
  }
}

/** Deck: tábuas do ponto até a água, com estacas na ponta. */
function deck(ctx: Ctx, p: Paleta, x: number, y: number, aguaAo: Casa | null, t: number) {
  const dx = aguaAo ? aguaAo.x - x : -1;
  const dy = aguaAo ? aguaAo.y - y : 0;
  ctx.save();
  ctx.translate((x + 0.5) * t, (y + 0.5) * t);
  // Desenhado apontando para a esquerda e girado para o lado da água.
  ctx.rotate(Math.atan2(dy, dx) - Math.PI);
  const x0 = -t * 1.35;
  const w = t * 1.55;
  const h = t * 0.66;
  const y0 = -h / 2;
  const borda = t * 0.045;
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = p.mata950;
  ctx.fillRect(x0 + t * 0.06, y0 + h, w * 0.8, t * 0.1);
  ctx.globalAlpha = 1;
  ctx.fillStyle = p.tinta;
  ctx.beginPath();
  ctx.roundRect(x0 - borda, y0 - borda, w + borda * 2, h + borda * 2, t * 0.08);
  ctx.fill();
  ctx.fillStyle = p.madeiraClara;
  ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = p.madeira;
  ctx.lineWidth = t * 0.035;
  for (let i = 1; i < 8; i++) {
    const lx = x0 + (w * i) / 8;
    ctx.beginPath();
    ctx.moveTo(lx, y0);
    ctx.lineTo(lx, y0 + h);
    ctx.stroke();
  }
  // Estacas e guarda-corpo na ponta.
  ctx.strokeStyle = p.tinta;
  ctx.lineWidth = t * 0.14;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x0 + t * 0.04, y0);
  ctx.lineTo(x0 + t * 0.04, y0 + h);
  ctx.stroke();
  ctx.strokeStyle = p.madeira;
  ctx.lineWidth = t * 0.07;
  ctx.stroke();
  for (const ey of [y0, y0 + h]) {
    circulo(ctx, x0 + t * 0.04, ey, t * 0.09, p.tinta);
    circulo(ctx, x0 + t * 0.04, ey, t * 0.055, p.madeiraEscura);
  }
  ctx.restore();
}

// ---------- Pontos de observação ----------

export type Casa = { x: number; y: number };

const VIZINHOS: Casa[] = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
];

/** Primeiro vizinho que atende `filtro` (ordem: cima, direita, esquerda, baixo). */
function vizinho(x: number, y: number, filtro: (vx: number, vy: number) => boolean): Casa | null {
  for (const d of VIZINHOS) {
    if (filtro(x + d.x, y + d.y)) return { x: x + d.x, y: y + d.y };
  }
  return null;
}

/**
 * Tile ao lado do ponto para onde o mascote olha: a estrutura (comedouro,
 * bebedouro, hide) ou a água (deck). A plataforma fica no próprio tile: null.
 */
export function estruturaDoPonto(tipo: TipoPonto, x: number, y: number): Casa | null {
  if (tipo === "plataforma") return null;
  if (tipo === "deck") return vizinho(x, y, (vx, vy) => ehLago(tileEm(vx, vy)) || tileEm(vx, vy) === "rio");
  return vizinho(x, y, (vx, vy) => {
    const tipoVizinho = tileEm(vx, vy);
    return !podeAndar(vx, vy) && !ehAgua(tipoVizinho) && tipoVizinho !== "sede";
  });
}

/** Tipo de ponto pelo dígito do mapa (vem dos dados do site). */
export type TipoDoPonto = (codigo: string) => TipoPonto | undefined;

// ---------- Objetos (ordenados pela base) ----------

type Objeto = { base: number; desenhar: () => void };

/** Sprite com plano B (bolinha) se o arquivo não carregou. */
function sprite(ctx: Ctx, p: Paleta, nome: NomeSprite, x: number, y: number, t: number, escala = 1, espelhar = false) {
  if (desenharSprite(ctx, nome, x, y, t, escala, espelhar)) return;
  circulo(ctx, x, y - t * 0.4 * escala, t * 0.4 * escala, nome.startsWith("arvore") ? p.folha600 : p.madeira);
}

/** Quantos tiles de mata há logo acima (0, 1 ou 2): define o tamanho da árvore. */
function mataAcima(x: number, y: number): number {
  if (!ehMata(tileEm(x, y - 1))) return 0;
  return ehMata(tileEm(x, y - 2)) ? 2 : 1;
}

function objetosDoMapa(ctx: Ctx, p: Paleta, t: number, tipoDoPonto: TipoDoPonto): Objeto[] {
  const objetos: Objeto[] = [];
  const add = (base: number, desenhar: () => void) => objetos.push({ base, desenhar });

  // Pontos: estruturas, marcador e os tiles ocupados (sem árvore ali).
  const ocupados = new Set<string>();
  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) {
      const codigo = codigoEm(x, y);
      const tipo = codigo ? tipoDoPonto(codigo) : undefined;
      if (!tipo) continue;
      const casa = estruturaDoPonto(tipo, x, y);
      if (tipo === "plataforma") {
        add((y + 1) * t, () => sprite(ctx, p, "plataforma", (x + 0.5) * t, (y + 1) * t, t));
      } else if (tipo !== "deck") {
        const c = casa ?? { x, y };
        ocupados.add(`${c.x},${c.y}`);
        const nome: NomeSprite = tipo === "comedouro" ? "comedouro" : tipo === "bebedouro" ? "bebedouro" : "hide";
        const bx = (c.x + 0.5) * t;
        const by = (c.y + 0.9) * t;
        add(by, () => {
          elipse(ctx, bx, by - t * 0.08, t * 0.5, t * 0.22, p.trilha);
          sprite(ctx, p, nome, bx, by, t, tipo === "hide" ? 1 : 0.95);
        });
      }
      add((y + 0.45) * t, () => sprite(ctx, p, "marcador", (x + 0.86) * t, (y + 0.45) * t, t, 0.7));
    }
  }

  // Sede: um sprite só sobre o retângulo dos tiles "H".
  let sx0 = Infinity;
  let sx1 = -Infinity;
  let sy1 = -Infinity;
  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) {
      if (tileEm(x, y) !== "sede") continue;
      sx0 = Math.min(sx0, x);
      sx1 = Math.max(sx1, x);
      sy1 = Math.max(sy1, y);
    }
  }
  if (sx1 >= sx0) {
    const cx = ((sx0 + sx1 + 1) / 2) * t;
    const base = (sy1 + 1) * t;
    add(base, () => sprite(ctx, p, "sede", cx, base, t));
  }

  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) {
      if (ocupados.has(`${x},${y}`)) continue;
      const tipo = tileEm(x, y);
      const r = ruido(x, y, 80);
      const espelhar = ruido(x, y, 81) < 0.5;
      const bx = (x + 0.5 + (ruido(x, y, 82) - 0.5) * 0.3) * t;
      const by = (y + 0.86 + (ruido(x, y, 83) - 0.5) * 0.16) * t;
      if (ehMata(tipo)) {
        // Árvores grandes só onde há mata acima (a copa não cobre a trilha); na borda, moitas.
        const acima = mataAcima(x, y);
        if (acima === 0) {
          add(by, () => sprite(ctx, p, r < 0.25 ? "moita-flor" : "moita", bx, by, t, 1 + r * 0.25, espelhar));
        } else {
          const nome: NomeSprite = r < 0.5 ? "arvore-redonda" : r < 0.9 ? "arvore-alta" : "arvore-florida";
          const escala = acima === 1 ? 0.72 : 0.92 + ruido(x, y, 84) * 0.25;
          add(by, () => sprite(ctx, p, nome, bx, by, t, escala, espelhar));
        }
      } else if (tipo === "pedra") {
        add(by, () => sprite(ctx, p, "pedra", bx, by, t, 0.95, espelhar));
      } else if (tipo === "jardim" && r < 0.4 && !pertoDaTrilha(x, y)) {
        add(by, () => sprite(ctx, p, "moita-flor", bx, by, t, 0.85, espelhar));
      } else if ((tipo === "grama" || tipo === "campo") && r < 0.07 && !pertoDaTrilha(x, y)) {
        add(by, () => sprite(ctx, p, r < 0.035 ? "pedra" : "moita", bx, by, t, 0.6, espelhar));
      }
    }
  }

  return objetos.sort((a, b) => a.base - b.base);
}

function pertoDaTrilha(x: number, y: number): boolean {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const tipo = tileEm(x + dx, y + dy);
      if (podeAndar(x + dx, y + dy) || tipo === "sede") return true;
    }
  }
  return false;
}

/**
 * Renderiza o mapa inteiro num canvas fora da tela, com `t` px por tile.
 * Chame depois de `carregarArte()` para sair com os sprites.
 */
export function renderizarMapa(p: Paleta, t: number, tipoDoPonto: TipoDoPonto): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = MAPA_LARGURA * t;
  canvas.height = MAPA_ALTURA * t;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  grama(ctx, p, t);
  regiao(ctx, t, porTipo((tipo) => tipo === "campo"), t * 0.08, t * 0.45, p.campoEscuro);
  regiao(ctx, t, porTipo((tipo) => tipo === "campo"), 0, t * 0.45, p.campo);
  regiao(ctx, t, porTipo((tipo) => tipo === "jardim"), 0, t * 0.45, p.gramaClara);
  // Chão da mata: sombra escura por baixo das copas.
  regiao(ctx, t, porTipo(ehMata), t * 0.1, t * 0.5, p.mata700);
  detalhesDoChao(ctx, p, t);
  agua(ctx, p, t);
  trilha(ctx, p, t);
  pontes(ctx, p, t);
  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) {
      const codigo = codigoEm(x, y);
      if (codigo && tipoDoPonto(codigo) === "deck") deck(ctx, p, x, y, estruturaDoPonto("deck", x, y), t);
    }
  }
  for (const objeto of objetosDoMapa(ctx, p, t, tipoDoPonto)) objeto.desenhar();
  return canvas;
}
