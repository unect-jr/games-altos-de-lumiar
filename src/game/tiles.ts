// Tiles do mapa desenhados por código (formas vetoriais simples).
// O mapa inteiro é pré-renderizado uma vez num canvas fora da tela;
// o loop só copia o recorte da câmera.
import type { TipoPonto } from "../data/types";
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

/**
 * Preenche o tile arredondando só os cantos "de fora" (onde os dois vizinhos
 * do canto são diferentes), para trilhas e lago parecerem contínuos.
 */
function formaConectada(
  ctx: Ctx,
  x: number,
  y: number,
  t: number,
  mesmo: (tipo: TileTipo) => boolean,
  cor: string,
) {
  const cima = mesmo(tileEm(x, y - 1));
  const baixo = mesmo(tileEm(x, y + 1));
  const esq = mesmo(tileEm(x - 1, y));
  const dir = mesmo(tileEm(x + 1, y));
  const r = t * 0.4;
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.roundRect(x * t, y * t, t, t, [
    !cima && !esq ? r : 0,
    !cima && !dir ? r : 0,
    !baixo && !dir ? r : 0,
    !baixo && !esq ? r : 0,
  ]);
  ctx.fill();
}

const ehLago = (tipo: TileTipo) => tipo === "lago";
// A ponte fica sobre o rio: o chão dela é água.
const ehRio = (tipo: TileTipo) => tipo === "rio" || tipo === "ponte";
const ehTrilha = (tipo: TileTipo) => tipo === "trilha" || tipo === "inicio" || tipo === "ponto";
// A trilha "emenda" na ponte sem arredondar o canto.
const ligaTrilha = (tipo: TileTipo) => ehTrilha(tipo) || tipo === "ponte";

// ---------- Camada 1: chão ----------

function tufos(ctx: Ctx, p: Paleta, x: number, y: number, t: number) {
  ctx.strokeStyle = p.gramaEscura;
  ctx.lineWidth = Math.max(1, t * 0.035);
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    if (ruido(x, y, i) < 0.45) continue;
    const bx = x * t + t * (0.15 + ruido(x, y, i + 10) * 0.7);
    const by = y * t + t * (0.2 + ruido(x, y, i + 20) * 0.65);
    ctx.beginPath();
    ctx.moveTo(bx - t * 0.06, by - t * 0.08);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + t * 0.06, by - t * 0.08);
    ctx.stroke();
  }
}

function agua(ctx: Ctx, p: Paleta, x: number, y: number, t: number, mesmo: (tipo: TileTipo) => boolean) {
  const px = x * t;
  const py = y * t;
  formaConectada(ctx, x, y, t, mesmo, p.agua);
  // Margem mais funda junto à terra (lado de baixo), dá volume.
  if (!mesmo(tileEm(x, y + 1)) && tileEm(x, y + 1) !== "ponte") {
    ctx.fillStyle = p.aguaFunda;
    ctx.fillRect(px, py + t * 0.82, t, t * 0.18);
  }
}

function desenharChao(ctx: Ctx, p: Paleta, tipo: TileTipo, x: number, y: number, t: number) {
  const px = x * t;
  const py = y * t;

  if (tipo === "arvore" || tipo === "mata") {
    ctx.fillStyle = p.gramaEscura;
    ctx.fillRect(px, py, t, t);
    return;
  }

  if (tipo === "campo") {
    ctx.fillStyle = p.campo;
    ctx.fillRect(px, py, t, t);
    ctx.strokeStyle = p.pasto;
    ctx.lineWidth = Math.max(1, t * 0.04);
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const bx = px + t * (0.1 + ruido(x, y, i) * 0.8);
      const by = py + t * (0.25 + ruido(x, y, i + 5) * 0.7);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + t * 0.04, by - t * 0.16);
      ctx.stroke();
    }
    return;
  }

  // Grama de base para todos os demais (inclusive sob lago, rio e trilha).
  ctx.fillStyle = p.grama;
  ctx.fillRect(px, py, t, t);

  if (ehLago(tipo)) {
    agua(ctx, p, x, y, t, ehLago);
    // Reflexos: tracinhos claros.
    ctx.strokeStyle = p.aguaReflexo;
    ctx.lineWidth = Math.max(1, t * 0.045);
    ctx.lineCap = "round";
    if (ruido(x, y, 7) > 0.4) {
      const rx = px + t * (0.2 + ruido(x, y, 8) * 0.4);
      const ry = py + t * (0.3 + ruido(x, y, 9) * 0.4);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + t * 0.28, ry);
      ctx.stroke();
    }
    return;
  }

  if (ehRio(tipo)) {
    agua(ctx, p, x, y, t, ehRio);
    if (tipo === "rio") {
      // Correnteza leve: ondinhas no sentido do rio (de cima para baixo).
      ctx.strokeStyle = p.aguaReflexo;
      ctx.lineWidth = Math.max(1, t * 0.04);
      ctx.lineCap = "round";
      for (let i = 0; i < 2; i++) {
        const rx = px + t * (0.25 + ruido(x, y, i + 70) * 0.5);
        const ry = py + t * (0.15 + i * 0.45);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.quadraticCurveTo(rx + t * 0.08, ry + t * 0.1, rx, ry + t * 0.2);
        ctx.stroke();
      }
    }
    return;
  }

  if (ehTrilha(tipo)) {
    formaConectada(ctx, x, y, t, ligaTrilha, p.trilha);
    for (let i = 0; i < 2; i++) {
      if (ruido(x, y, i + 30) < 0.5) continue;
      circulo(
        ctx,
        px + t * (0.2 + ruido(x, y, i + 31) * 0.6),
        py + t * (0.2 + ruido(x, y, i + 32) * 0.6),
        t * 0.04,
        p.trilhaEscura,
      );
    }
    if (tipo === "inicio") {
      // Marquinha do ponto de partida.
      ctx.strokeStyle = p.creme50;
      ctx.lineWidth = Math.max(1, t * 0.05);
      ctx.setLineDash([t * 0.08, t * 0.08]);
      ctx.beginPath();
      ctx.arc(px + t / 2, py + t / 2, t * 0.32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    return;
  }

  tufos(ctx, p, x, y, t);
}

// ---------- Camada 2: objetos (de cima para baixo, para sobrepor certo) ----------

function araucaria(ctx: Ctx, p: Paleta, px: number, py: number, t: number) {
  const cx = px + t / 2;
  elipse(ctx, cx, py + t * 0.9, t * 0.3, t * 0.08, p.sombra);
  ctx.fillStyle = p.madeira;
  ctx.fillRect(cx - t * 0.05, py + t * 0.15, t * 0.1, t * 0.78);
  // Copa em guarda-chuva, em camadas (pode passar um pouco para o tile de cima).
  elipse(ctx, cx, py + t * 0.42, t * 0.32, t * 0.1, p.mata900);
  elipse(ctx, cx, py + t * 0.16, t * 0.5, t * 0.17, p.mata700);
  elipse(ctx, cx, py + t * 0.08, t * 0.36, t * 0.1, p.mata500);
}

function folhosa(ctx: Ctx, p: Paleta, px: number, py: number, t: number) {
  const cx = px + t / 2;
  elipse(ctx, cx, py + t * 0.9, t * 0.36, t * 0.09, p.sombra);
  ctx.fillStyle = p.madeira;
  ctx.fillRect(cx - t * 0.06, py + t * 0.5, t * 0.12, t * 0.42);
  circulo(ctx, cx - t * 0.2, py + t * 0.42, t * 0.26, p.mata700);
  circulo(ctx, cx + t * 0.2, py + t * 0.42, t * 0.26, p.mata700);
  circulo(ctx, cx, py + t * 0.28, t * 0.34, p.mata500);
  circulo(ctx, cx - t * 0.1, py + t * 0.18, t * 0.12, p.folha600);
}

function moita(ctx: Ctx, p: Paleta, cx: number, cy: number, r: number, cor: string) {
  elipse(ctx, cx, cy + r * 0.7, r * 1.1, r * 0.35, p.sombra);
  circulo(ctx, cx - r * 0.55, cy + r * 0.1, r * 0.7, cor);
  circulo(ctx, cx + r * 0.55, cy + r * 0.1, r * 0.7, cor);
  circulo(ctx, cx, cy - r * 0.25, r * 0.8, cor);
  circulo(ctx, cx - r * 0.25, cy - r * 0.45, r * 0.25, p.folha400);
}

function mato(ctx: Ctx, p: Paleta, x: number, y: number, t: number) {
  const px = x * t;
  const py = y * t;
  moita(ctx, p, px + t * 0.3, py + t * 0.35, t * 0.18, p.mata500);
  moita(ctx, p, px + t * 0.68, py + t * 0.62, t * 0.2, p.folha600);
  if (ruido(x, y, 40) > 0.5) moita(ctx, p, px + t * 0.28, py + t * 0.78, t * 0.13, p.mata700);
}

function jardim(ctx: Ctx, p: Paleta, x: number, y: number, t: number) {
  const px = x * t;
  const py = y * t;
  moita(ctx, p, px + t * 0.5, py + t * 0.52, t * 0.26, p.folha600);
  // Bolinhas de hortênsia em cachos azuis e lilás.
  const cachos = [
    [0.32, 0.42],
    [0.66, 0.4],
    [0.5, 0.64],
  ] as const;
  cachos.forEach(([fx, fy], i) => {
    const cor = ruido(x, y, 50 + i) > 0.5 ? p.hortensia : p.hortensiaLilas;
    const cx = px + t * fx;
    const cy = py + t * fy;
    const r = t * 0.05;
    circulo(ctx, cx - r, cy, r, cor);
    circulo(ctx, cx + r, cy, r, cor);
    circulo(ctx, cx, cy - r, r, cor);
    circulo(ctx, cx, cy + r * 0.6, r, cor);
  });
}

function pedra(ctx: Ctx, p: Paleta, px: number, py: number, t: number) {
  elipse(ctx, px + t * 0.52, py + t * 0.8, t * 0.42, t * 0.12, p.sombra);
  elipse(ctx, px + t * 0.5, py + t * 0.58, t * 0.42, t * 0.3, p.pedraEscura);
  elipse(ctx, px + t * 0.46, py + t * 0.5, t * 0.36, t * 0.24, p.pedra);
  elipse(ctx, px + t * 0.36, py + t * 0.42, t * 0.12, t * 0.06, p.creme100);
}

/** Casa inteira desenhada a partir do canto superior esquerdo do bloco de H. */
function casa(ctx: Ctx, p: Paleta, x: number, y: number, t: number) {
  let largura = 0;
  while (tileEm(x + largura, y) === "sede") largura++;
  let altura = 0;
  while (tileEm(x, y + altura) === "sede") altura++;

  const px = x * t;
  const py = y * t;
  const w = largura * t;
  const h = altura * t;
  const topoParede = py + h * 0.55;
  const topoVaranda = py + h * 0.8;

  // Sombra.
  ctx.fillStyle = p.sombra;
  ctx.fillRect(px + t * 0.15, py + h - t * 0.05, w, t * 0.15);

  // Parede da frente com janelas e porta.
  ctx.fillStyle = p.creme100;
  ctx.fillRect(px + t * 0.08, topoParede, w - t * 0.16, topoVaranda - topoParede);
  const alturaJanela = (topoVaranda - topoParede) * 0.5;
  const yJanela = topoParede + (topoVaranda - topoParede) * 0.22;
  for (let i = 0; i < largura; i++) {
    const jx = px + i * t + t * 0.3;
    if (i === Math.floor(largura / 2)) {
      ctx.fillStyle = p.madeiraEscura;
      ctx.fillRect(jx, topoParede + (topoVaranda - topoParede) * 0.15, t * 0.4, (topoVaranda - topoParede) * 0.85);
    } else {
      ctx.fillStyle = p.madeira;
      ctx.fillRect(jx - t * 0.04, yJanela - t * 0.04, t * 0.48, alturaJanela + t * 0.08);
      ctx.fillStyle = p.neblina;
      ctx.fillRect(jx, yJanela, t * 0.4, alturaJanela);
    }
  }

  // Varanda de madeira com pilares.
  ctx.fillStyle = p.madeira;
  ctx.fillRect(px, topoVaranda, w, py + h - topoVaranda);
  ctx.fillStyle = p.madeiraEscura;
  ctx.fillRect(px, py + h - t * 0.06, w, t * 0.06);
  for (let i = 0; i <= largura; i++) {
    const colX = Math.min(px + i * t, px + w - t * 0.08);
    ctx.fillRect(colX, topoParede, t * 0.08, py + h - topoParede);
  }

  // Telhado de telha (passa um pouco para cima, como visto de cima/frente).
  const topoTelhado = py - t * 0.25;
  const baseTelhado = topoParede + t * 0.08;
  ctx.fillStyle = p.terracota;
  ctx.beginPath();
  ctx.roundRect(px - t * 0.12, topoTelhado, w + t * 0.24, baseTelhado - topoTelhado, t * 0.12);
  ctx.fill();
  // Fileiras de telhas, desencontradas.
  ctx.strokeStyle = p.terracotaEscura;
  ctx.lineWidth = Math.max(1, t * 0.035);
  const passo = t * 0.22;
  let fileira = 0;
  for (let ly = topoTelhado + passo; ly < baseTelhado - passo * 0.3; ly += passo, fileira++) {
    ctx.beginPath();
    ctx.moveTo(px - t * 0.05, ly);
    ctx.lineTo(px + w + t * 0.05, ly);
    ctx.stroke();
    const desloca = fileira % 2 === 0 ? 0 : passo * 0.75;
    for (let lx = px + desloca; lx < px + w; lx += passo * 1.5) {
      ctx.beginPath();
      ctx.moveTo(lx, ly - passo);
      ctx.lineTo(lx, ly);
      ctx.stroke();
    }
  }
  // Cumeeira.
  ctx.fillStyle = p.terracotaEscura;
  ctx.fillRect(px + t * 0.2, topoTelhado + t * 0.02, w - t * 0.4, t * 0.09);
}

/** Mata fechada: moitas e, às vezes, uma árvore baixa. */
function mataFechada(ctx: Ctx, p: Paleta, x: number, y: number, t: number) {
  if (ruido(x, y, 41) > 0.62) folhosa(ctx, p, x * t, y * t, t);
  else mato(ctx, p, x, y, t);
}

function ponte(ctx: Ctx, p: Paleta, px: number, py: number, t: number) {
  const topo = py + t * 0.16;
  const altura = t * 0.68;
  ctx.fillStyle = p.sombra;
  ctx.fillRect(px, topo + altura, t, t * 0.08);
  ctx.fillStyle = p.madeira;
  ctx.fillRect(px, topo, t, altura);
  // Tábuas atravessadas (o caminho é na horizontal).
  ctx.strokeStyle = p.madeiraEscura;
  ctx.lineWidth = Math.max(1, t * 0.03);
  for (let i = 1; i < 5; i++) {
    const lx = px + (t * i) / 5;
    ctx.beginPath();
    ctx.moveTo(lx, topo);
    ctx.lineTo(lx, topo + altura);
    ctx.stroke();
  }
  // Corrimãos em cima e embaixo, com postes.
  ctx.fillStyle = p.madeiraEscura;
  ctx.fillRect(px, topo - t * 0.02, t, t * 0.07);
  ctx.fillRect(px, topo + altura - t * 0.05, t, t * 0.07);
  ctx.fillRect(px + t * 0.06, topo - t * 0.08, t * 0.09, t * 0.14);
  ctx.fillRect(px + t * 0.06, topo + altura - t * 0.08, t * 0.09, t * 0.14);
}

function desenharObjeto(ctx: Ctx, p: Paleta, tipo: TileTipo, x: number, y: number, t: number) {
  const px = x * t;
  const py = y * t;
  switch (tipo) {
    case "arvore":
      if (ruido(x, y, 60) < 0.55) araucaria(ctx, p, px, py, t);
      else folhosa(ctx, p, px, py, t);
      break;
    case "mata":
      mataFechada(ctx, p, x, y, t);
      break;
    case "jardim":
      jardim(ctx, p, x, y, t);
      break;
    case "pedra":
      pedra(ctx, p, px, py, t);
      break;
    case "ponte":
      ponte(ctx, p, px, py, t);
      break;
    case "sede":
      if (tileEm(x - 1, y) !== "sede" && tileEm(x, y - 1) !== "sede") casa(ctx, p, x, y, t);
      break;
    default:
      break;
  }
}

// ---------- Camada 3: pontos de observação ----------

/** Plataforma de madeira elevada, no próprio tile (o mascote sobe nela). */
function plataforma(ctx: Ctx, p: Paleta, px: number, py: number, t: number) {
  elipse(ctx, px + t / 2, py + t * 0.94, t * 0.44, t * 0.07, p.sombra);
  ctx.fillStyle = p.madeiraEscura;
  for (const fx of [0.12, 0.8]) ctx.fillRect(px + t * fx, py + t * 0.5, t * 0.08, t * 0.44);
  // Piso com tábuas.
  ctx.fillStyle = p.madeira;
  ctx.fillRect(px + t * 0.06, py + t * 0.3, t * 0.88, t * 0.36);
  ctx.strokeStyle = p.madeiraEscura;
  ctx.lineWidth = Math.max(1, t * 0.025);
  for (let i = 1; i < 3; i++) {
    const ly = py + t * (0.3 + i * 0.12);
    ctx.beginPath();
    ctx.moveTo(px + t * 0.06, ly);
    ctx.lineTo(px + t * 0.94, ly);
    ctx.stroke();
  }
  ctx.fillStyle = p.madeiraEscura;
  ctx.fillRect(px + t * 0.06, py + t * 0.66, t * 0.88, t * 0.06);
  // Guarda-corpo no fundo.
  ctx.fillRect(px + t * 0.06, py + t * 0.02, t * 0.07, t * 0.3);
  ctx.fillRect(px + t * 0.87, py + t * 0.02, t * 0.07, t * 0.3);
  ctx.fillRect(px + t * 0.06, py + t * 0.04, t * 0.88, t * 0.06);
  ctx.fillRect(px + t * 0.06, py + t * 0.17, t * 0.88, t * 0.04);
}

/** Comedouro com telhadinho e frutas. */
function comedouro(ctx: Ctx, p: Paleta, px: number, py: number, t: number) {
  const cx = px + t / 2;
  elipse(ctx, cx, py + t * 0.9, t * 0.24, t * 0.06, p.sombra);
  ctx.fillStyle = p.madeiraEscura;
  ctx.fillRect(cx - t * 0.04, py + t * 0.4, t * 0.08, t * 0.52);
  ctx.fillStyle = p.madeira;
  ctx.beginPath();
  ctx.roundRect(cx - t * 0.3, py + t * 0.36, t * 0.6, t * 0.13, t * 0.03);
  ctx.fill();
  // Frutas na bandeja: banana e mamão.
  elipse(ctx, cx - t * 0.13, py + t * 0.35, t * 0.11, t * 0.04, p.canario);
  circulo(ctx, cx + t * 0.06, py + t * 0.34, t * 0.05, p.sabia);
  circulo(ctx, cx + t * 0.17, py + t * 0.35, t * 0.045, p.sabia);
  ctx.fillStyle = p.terracota;
  ctx.beginPath();
  ctx.moveTo(cx - t * 0.36, py + t * 0.22);
  ctx.lineTo(cx, py + t * 0.02);
  ctx.lineTo(cx + t * 0.36, py + t * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.madeiraEscura;
  ctx.fillRect(cx - t * 0.26, py + t * 0.22, t * 0.04, t * 0.15);
  ctx.fillRect(cx + t * 0.22, py + t * 0.22, t * 0.04, t * 0.15);
}

/** Bebedouro vermelho pendurado num poste. */
function bebedouro(ctx: Ctx, p: Paleta, px: number, py: number, t: number) {
  const poste = px + t * 0.3;
  elipse(ctx, poste, py + t * 0.92, t * 0.16, t * 0.05, p.sombra);
  ctx.fillStyle = p.madeiraEscura;
  ctx.fillRect(poste - t * 0.035, py + t * 0.08, t * 0.07, t * 0.84);
  ctx.fillRect(poste, py + t * 0.08, t * 0.36, t * 0.05);
  // Fio e frasco.
  const fx = poste + t * 0.32;
  ctx.strokeStyle = p.tinta;
  ctx.lineWidth = Math.max(1, t * 0.02);
  ctx.beginPath();
  ctx.moveTo(fx, py + t * 0.12);
  ctx.lineTo(fx, py + t * 0.22);
  ctx.stroke();
  ctx.fillStyle = p.tie;
  ctx.beginPath();
  ctx.roundRect(fx - t * 0.09, py + t * 0.22, t * 0.18, t * 0.3, t * 0.07);
  ctx.fill();
  elipse(ctx, fx - t * 0.03, py + t * 0.3, t * 0.025, t * 0.06, p.creme100);
  // Base com florzinhas amarelas.
  elipse(ctx, fx, py + t * 0.55, t * 0.17, t * 0.05, p.tie);
  for (const dx of [-0.11, 0, 0.11]) circulo(ctx, fx + t * dx, py + t * 0.55, t * 0.03, p.canario);
}

/** Hide: cabaninha de tábuas com uma janelinha comprida. */
function hide(ctx: Ctx, p: Paleta, px: number, py: number, t: number) {
  elipse(ctx, px + t / 2, py + t * 0.94, t * 0.48, t * 0.08, p.sombra);
  ctx.fillStyle = p.madeira;
  ctx.fillRect(px + t * 0.1, py + t * 0.3, t * 0.8, t * 0.62);
  ctx.strokeStyle = p.madeiraEscura;
  ctx.lineWidth = Math.max(1, t * 0.025);
  for (let i = 1; i < 5; i++) {
    const lx = px + t * (0.1 + i * 0.16);
    ctx.beginPath();
    ctx.moveTo(lx, py + t * 0.3);
    ctx.lineTo(lx, py + t * 0.92);
    ctx.stroke();
  }
  ctx.fillStyle = p.tinta;
  ctx.fillRect(px + t * 0.2, py + t * 0.48, t * 0.6, t * 0.1);
  // Telhado inclinado.
  ctx.fillStyle = p.madeiraEscura;
  ctx.beginPath();
  ctx.moveTo(px + t * 0.02, py + t * 0.34);
  ctx.lineTo(px + t * 0.14, py + t * 0.1);
  ctx.lineTo(px + t * 0.86, py + t * 0.1);
  ctx.lineTo(px + t * 0.98, py + t * 0.34);
  ctx.closePath();
  ctx.fill();
  // Um pouco de folhagem de camuflagem.
  circulo(ctx, px + t * 0.2, py + t * 0.12, t * 0.08, p.mata500);
  circulo(ctx, px + t * 0.74, py + t * 0.1, t * 0.07, p.folha600);
}

/** Deck: tábuas do ponto até a água, com estacas e guarda-corpo na ponta. */
function deck(ctx: Ctx, p: Paleta, x: number, y: number, agua: Casa | null, t: number) {
  let x0 = x * t;
  let y0 = y * t + t * 0.2;
  let w = t;
  let h = t * 0.62;
  if (agua && agua.y === y) {
    w = t * 1.75;
    if (agua.x < x) x0 -= t * 0.75;
  } else if (agua) {
    x0 = x * t + t * 0.18;
    w = t * 0.64;
    y0 = Math.min(y, agua.y) * t + (agua.y < y ? t * 0.25 : 0);
    h = t * 1.75;
  }
  ctx.fillStyle = p.sombra;
  ctx.fillRect(x0 + t * 0.05, y0 + h, w, t * 0.08);
  ctx.fillStyle = p.madeira;
  ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = p.madeiraEscura;
  ctx.lineWidth = Math.max(1, t * 0.03);
  const horizontal = !agua || agua.y === y;
  const n = 6;
  for (let i = 1; i < n; i++) {
    ctx.beginPath();
    if (horizontal) {
      ctx.moveTo(x0 + (w * i) / n, y0);
      ctx.lineTo(x0 + (w * i) / n, y0 + h);
    } else {
      ctx.moveTo(x0, y0 + (h * i) / n);
      ctx.lineTo(x0 + w, y0 + (h * i) / n);
    }
    ctx.stroke();
  }
  // Estacas e guarda-corpo na ponta sobre a água.
  ctx.fillStyle = p.madeiraEscura;
  const e = t * 0.1;
  if (agua && agua.x < x) {
    ctx.fillRect(x0, y0 - e * 0.4, e, h + e * 0.8);
  } else if (agua && agua.x > x) {
    ctx.fillRect(x0 + w - e, y0 - e * 0.4, e, h + e * 0.8);
  } else if (agua && agua.y < y) {
    ctx.fillRect(x0 - e * 0.4, y0, w + e * 0.8, e);
  } else if (agua) {
    ctx.fillRect(x0 - e * 0.4, y0 + h - e, w + e * 0.8, e);
  }
}

/** Bandeirinha discreta no canto do ponto, para ser fácil de achar. */
function bandeirinha(ctx: Ctx, p: Paleta, px: number, py: number, t: number) {
  const mx = px + t * 0.86;
  ctx.fillStyle = p.madeiraEscura;
  ctx.fillRect(mx - t * 0.02, py + t * 0.02, t * 0.04, t * 0.5);
  ctx.fillStyle = p.canario;
  ctx.beginPath();
  ctx.moveTo(mx + t * 0.02, py + t * 0.03);
  ctx.lineTo(mx + t * 0.02, py + t * 0.21);
  ctx.lineTo(mx - t * 0.2, py + t * 0.12);
  ctx.closePath();
  ctx.fill();
  circulo(ctx, mx, py + t * 0.52, t * 0.035, p.madeiraEscura);
}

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
    return !podeAndar(vx, vy) && !ehLago(tipoVizinho) && !ehRio(tipoVizinho) && tipoVizinho !== "sede";
  });
}

/**
 * Desenha a estrutura do ponto. Plataforma fica no próprio tile (o mascote sobe);
 * comedouro, bebedouro e hide ficam num tile bloqueado ao lado (o mascote para em
 * frente); o deck sai do ponto para a água.
 */
function desenharPonto(ctx: Ctx, p: Paleta, tipo: TipoPonto, x: number, y: number, t: number) {
  const ao = estruturaDoPonto(tipo, x, y);
  if (tipo === "plataforma") {
    plataforma(ctx, p, x * t, y * t, t);
  } else if (tipo === "deck") {
    deck(ctx, p, x, y, ao, t);
  } else {
    const casa = ao ?? { x, y };
    // Clareira no chão para a estrutura não brigar com a vegetação.
    elipse(ctx, casa.x * t + t / 2, casa.y * t + t * 0.7, t * 0.46, t * 0.3, p.trilha);
    if (tipo === "comedouro") comedouro(ctx, p, casa.x * t, casa.y * t, t);
    else if (tipo === "bebedouro") bebedouro(ctx, p, casa.x * t, casa.y * t, t);
    else hide(ctx, p, casa.x * t, casa.y * t, t);
  }
  bandeirinha(ctx, p, x * t, y * t, t);
}

/** Tipo de ponto pelo dígito do mapa (vem dos dados do site). */
export type TipoDoPonto = (codigo: string) => TipoPonto | undefined;

/** Renderiza o mapa inteiro num canvas fora da tela, com `t` px por tile. */
export function renderizarMapa(p: Paleta, t: number, tipoDoPonto: TipoDoPonto): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = MAPA_LARGURA * t;
  canvas.height = MAPA_ALTURA * t;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) desenharChao(ctx, p, tileEm(x, y), x, y, t);
  }
  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) desenharObjeto(ctx, p, tileEm(x, y), x, y, t);
  }
  // Pontos por último: as estruturas ficam por cima da vegetação vizinha.
  for (let y = 0; y < MAPA_ALTURA; y++) {
    for (let x = 0; x < MAPA_LARGURA; x++) {
      const codigo = codigoEm(x, y);
      const tipo = codigo ? tipoDoPonto(codigo) : undefined;
      if (tipo) desenharPonto(ctx, p, tipo, x, y, t);
    }
  }
  return canvas;
}
