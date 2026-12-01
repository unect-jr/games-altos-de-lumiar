// Mascote explorador (chapéu, colete, mochila e binóculo) desenhado direto no
// Canvas, com as cores dos tokens. Unidades do desenho: 32 = 1 tile, origem no
// chão entre os pés, y negativo para cima. "esquerda" é o perfil base; a direita
// é o mesmo perfil espelhado.
import type { Direcao } from "./engine";
import type { QuadroMascote } from "./mascote";
import type { Paleta } from "./paleta";

type Ctx = CanvasRenderingContext2D;
type Vista = "frente" | "costas" | "lado";

function elipse(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, cor: string) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function retangulo(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, cor: string) {
  ctx.fillStyle = cor;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** Membro como traço grosso de ponta redonda. */
function membro(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, largura: number, cor: string) {
  ctx.strokeStyle = cor;
  ctx.lineWidth = largura;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function misturar(a: number, b: number, k: number): number {
  return a + (b - a) * k;
}

/** Tronquinho para sentar (aparece aos poucos). */
function toco(ctx: Ctx, p: Paleta, q: QuadroMascote, topoY: number, lado: boolean) {
  if (q.toco < 0.02) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, q.toco);
  const cx = lado ? 2 : 0;
  retangulo(ctx, cx - 5, topoY, 10, -topoY, 1.5, p.madeira);
  elipse(ctx, cx, topoY, 5, 1.6, p.madeiraEscura);
  elipse(ctx, cx, topoY, 3, 0.8, p.madeira);
  ctx.restore();
}

function pernas(ctx: Ctx, p: Paleta, q: QuadroMascote, vista: Vista, quadrilY: number) {
  if (vista === "lado") {
    // Perna de trás (mais escura) e da frente balançam em sentidos opostos;
    // sentado ou agachado, o pé vai para a frente.
    const frente = 8 - q.perna;
    for (const tras of [true, false]) {
      const quadrilX = tras ? 1.8 : -0.8;
      const balanco = tras ? -q.passo * 2.6 : q.passo * 2.6;
      const peX = (tras ? 2.2 : -1.8) + balanco - frente * 1.1 - (tras ? 0 : q.abertura * 0.5);
      const levanta = Math.max(0, tras ? q.passo : -q.passo) * 1.6;
      membro(ctx, quadrilX, quadrilY, peX, -2 - levanta, 4, tras ? p.tinta : p.madeiraEscura);
      elipse(ctx, peX - 1.2, -1.3 - levanta, 2.6, 1.4, p.tinta);
    }
    return;
  }
  for (const s of [-1, 1]) {
    const levanta = Math.max(0, s * q.passo) * 2;
    const peX = s * (2.8 + q.abertura);
    membro(ctx, s * 2.8, quadrilY, peX, -2 - levanta, 4, p.madeiraEscura);
    if (vista === "frente") elipse(ctx, peX, -1.2 - levanta, 2.3, 1.4, p.tinta);
  }
}

function binoculoDeFrente(ctx: Ctx, p: Paleta, cx: number, cy: number) {
  retangulo(ctx, cx - 3.4, cy - 1.5, 6.8, 3, 1.2, p.tinta);
  for (const s of [-1, 1]) {
    elipse(ctx, cx + s * 2.2, cy + 1.1, 2.1, 2.1, p.tinta);
    elipse(ctx, cx + s * 2.2, cy + 1.1, 0.9, 0.9, p.neblina);
  }
}

function chapeu(ctx: Ctx, p: Paleta, cabecaY: number, lado: boolean) {
  elipse(ctx, lado ? -1 : 0, cabecaY - 3.9, lado ? 10 : 11, lado ? 2.6 : 3, p.pasto);
  retangulo(ctx, -5.8, cabecaY - 10.5, 11.6, 7, 3, p.pasto);
  ctx.fillStyle = p.madeira;
  ctx.fillRect(-5.8, cabecaY - 6.3, 11.6, 2);
}

function olho(ctx: Ctx, p: Paleta, x: number, y: number, piscando: boolean) {
  if (piscando) {
    membro(ctx, x - 1.2, y, x + 1.2, y, 0.8, p.tinta);
    return;
  }
  elipse(ctx, x, y, 1.35, 1.6, p.tinta);
  elipse(ctx, x + 0.45, y - 0.6, 0.5, 0.5, p.creme50);
}

function bochecha(ctx: Ctx, p: Paleta, x: number, y: number) {
  ctx.save();
  ctx.globalAlpha = 0.45;
  elipse(ctx, x, y, 1.1, 1.1, p.sabia);
  ctx.restore();
}

/** Corpo do mascote com os pés em (x, y), sem contorno nem sombra. */
function desenharCorpo(
  ctx: Ctx,
  p: Paleta,
  t: number,
  x: number,
  y: number,
  direcao: Direcao,
  q: QuadroMascote,
) {
  const vista: Vista = direcao === "baixo" ? "frente" : direcao === "cima" ? "costas" : "lado";
  const lado = vista === "lado";

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(t / 32, t / 32);
  if (direcao === "direita") ctx.scale(-1, 1);

  const quadrilY = -1 - q.perna;
  toco(ctx, p, q, quadrilY + 1, lado);
  pernas(ctx, p, q, vista, quadrilY);

  // Tronco a partir do quadril: sobe no passo, respira parado e inclina agachado.
  ctx.save();
  ctx.translate(0, quadrilY);
  if (lado) ctx.rotate(-q.inclinar);
  const baseTronco = 2 - q.sobe;
  const topoTronco = baseTronco - 13 - q.respira * 0.45;
  const cabecaY = topoTronco - 4.5 + q.respira * 0.15 + (lado ? 0 : q.inclinar * 8);
  const ombroY = topoTronco + 2.6;
  const peitoY = topoTronco + 8;

  if (lado) {
    retangulo(ctx, 3, topoTronco + 1.5, 5, 10, 2.5, p.hortensia); // mochila
    retangulo(ctx, -6, topoTronco, 12, baseTronco - topoTronco, 5, p.sabia);
    membro(ctx, 1.5, topoTronco + 1, -3.5, peitoY - 1, 0.8, p.tinta); // alça do binóculo
  } else {
    retangulo(ctx, -8, topoTronco, 16, baseTronco - topoTronco, 5, p.sabia);
    if (vista === "costas") {
      retangulo(ctx, -5.5, topoTronco + 1.5, 11, 10, 3, p.hortensia);
      retangulo(ctx, -4, topoTronco + 6, 8, 3.5, 1.5, p.mata700);
    } else {
      const alcaY = misturar(peitoY - 1.5, cabecaY + 3, q.bracos);
      membro(ctx, -5.5, topoTronco + 1, 0, alcaY, 0.8, p.tinta);
      membro(ctx, 5.5, topoTronco + 1, 0, alcaY, 0.8, p.tinta);
    }
  }

  // Binóculo: no peito; sobe até os olhos junto com os braços.
  const binoX = lado ? misturar(-4.5, -8, q.bracos) : 0;
  const binoY = misturar(peitoY, cabecaY + 0.6, q.bracos);
  const erguido = q.bracos >= 0.5;

  const desenharBracos = () => {
    // De frente/costas, os dois braços; de lado, só o mais perto.
    for (const s of lado ? [0] : [-1, 1]) {
      const ombroX = lado ? -0.5 : s * 7.2;
      const descidoX = lado ? -1 - q.passo * 2.6 : s * 8.6;
      const descidoY = ombroY + 8 + (lado ? 0 : s * q.passo * 1.2);
      const erguidoX = lado ? binoX + 1.5 : s * (vista === "costas" ? 6 : 3.2);
      const erguidoY = lado ? binoY + 1.5 : cabecaY + 2.2;
      const maoX = misturar(descidoX, erguidoX, q.bracos);
      const maoY = misturar(descidoY, erguidoY, q.bracos);
      membro(ctx, ombroX, ombroY, maoX, maoY, 4, p.terracota);
      elipse(ctx, maoX, maoY, 1.7, 1.7, p.pele);
    }
  };

  if (vista === "costas") {
    desenharBracos();
    elipse(ctx, 0, cabecaY, 7.4, 7.2, p.madeiraEscura);
    chapeu(ctx, p, cabecaY, false);
  } else {
    if (!erguido) binoculoDeFrente(ctx, p, binoX, binoY);
    elipse(ctx, 0, cabecaY, 7.4, 7.2, p.pele);
    if (lado) {
      // Cabelo na nuca, olho, nariz e bochecha.
      ctx.fillStyle = p.madeiraEscura;
      ctx.beginPath();
      ctx.moveTo(1, cabecaY - 5.5);
      ctx.quadraticCurveTo(6.5, cabecaY - 4.5, 6, cabecaY + 1.5);
      ctx.quadraticCurveTo(4, cabecaY - 0.5, 1, cabecaY - 0.5);
      ctx.fill();
      olho(ctx, p, -3.6, cabecaY + 0.5, q.piscando);
      elipse(ctx, -6.3, cabecaY + 1.3, 1.1, 1.1, p.pele);
      bochecha(ctx, p, -2.6, cabecaY + 2.7);
    } else {
      olho(ctx, p, -2.4, cabecaY + 0.5, q.piscando);
      olho(ctx, p, 2.4, cabecaY + 0.5, q.piscando);
      ctx.strokeStyle = p.tinta;
      ctx.lineWidth = 0.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-1.8, cabecaY + 3.3);
      ctx.quadraticCurveTo(0, cabecaY + 4.5, 1.8, cabecaY + 3.3);
      ctx.stroke();
      bochecha(ctx, p, -4.2, cabecaY + 2.5);
      bochecha(ctx, p, 4.2, cabecaY + 2.5);
    }
    chapeu(ctx, p, cabecaY, lado);
    if (erguido) {
      if (lado) {
        retangulo(ctx, binoX - 2.5, binoY - 1.6, 6, 3.2, 1.2, p.tinta);
        elipse(ctx, binoX - 2.6, binoY, 1, 1.5, p.neblina);
      } else {
        binoculoDeFrente(ctx, p, binoX, binoY);
      }
    }
    desenharBracos();
  }

  ctx.restore();
  ctx.restore();
}

/** Balão de "!" sobre o personagem; `escala` 0..1 para o "pop". */
export function desenharBalao(ctx: CanvasRenderingContext2D, p: Paleta, cx: number, base: number, t: number, escala: number) {
  const w = t * 0.46;
  const h = t * 0.56;
  ctx.save();
  ctx.translate(cx, base);
  ctx.scale(escala, escala);
  ctx.fillStyle = p.creme50;
  ctx.strokeStyle = p.mata900;
  ctx.lineWidth = Math.max(2, t * 0.04);
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h - t * 0.1, w, h, t * 0.1);
  ctx.moveTo(-t * 0.07, -t * 0.1);
  ctx.lineTo(0, 0);
  ctx.lineTo(t * 0.07, -t * 0.1);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = p.tinta;
  ctx.beginPath();
  ctx.roundRect(-t * 0.045, -h - t * 0.02, t * 0.09, h * 0.52, t * 0.04);
  ctx.arc(0, -t * 0.23, t * 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

let camadaCorpo: HTMLCanvasElement | null = null;
let camadaContorno: HTMLCanvasElement | null = null;

function camada(canvas: HTMLCanvasElement | null, w: number, h: number): HTMLCanvasElement {
  const c = canvas ?? document.createElement("canvas");
  if (c.width !== w) c.width = w;
  if (c.height !== h) c.height = h;
  return c;
}

/**
 * Desenha o mascote com os pés em (x, y) px do canvas, para um tile de `t` px.
 * A elevação da plataforma já deve vir somada em `y` por quem chama.
 * O corpo é desenhado numa camada à parte e ganha um contorno escuro em volta
 * de tudo (cara de adesivo/cartoon), como os sprites do mapa.
 */
export function desenharMascote(
  ctx: Ctx,
  p: Paleta,
  t: number,
  x: number,
  y: number,
  direcao: Direcao,
  q: QuadroMascote,
) {
  const lado = direcao === "esquerda" || direcao === "direita";
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(t / 32, t / 32);
  // Sombra no chão (encolhe um pouco quando o corpo sobe no passo).
  elipse(ctx, 0, -0.4, (lado ? 9 : 10) - q.sobe * 0.6, 2.8, p.sombra);
  ctx.restore();

  const larg = Math.ceil(t * 1.6);
  const alt = Math.ceil(t * 1.7);
  const pe = Math.round(alt - t * 0.15);
  camadaCorpo = camada(camadaCorpo, larg, alt);
  camadaContorno = camada(camadaContorno, larg, alt);
  const corpo = camadaCorpo.getContext("2d");
  const contorno = camadaContorno.getContext("2d");
  if (!corpo || !contorno) return;
  corpo.setTransform(1, 0, 0, 1, 0, 0);
  corpo.clearRect(0, 0, larg, alt);
  desenharCorpo(corpo, p, t, larg / 2, pe, direcao, q);

  // Silhueta escura do corpo, carimbada em volta para virar contorno.
  contorno.globalCompositeOperation = "copy";
  contorno.drawImage(camadaCorpo, 0, 0);
  contorno.globalCompositeOperation = "source-in";
  contorno.fillStyle = p.tinta;
  contorno.fillRect(0, 0, larg, alt);
  contorno.globalCompositeOperation = "source-over";

  const e = Math.max(1.5, t * 0.045);
  const ox = Math.round(x - larg / 2);
  const oy = Math.round(y - pe);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.drawImage(camadaContorno, ox + Math.cos(a) * e, oy + Math.sin(a) * e);
  }
  ctx.drawImage(camadaCorpo, ox, oy);
}
