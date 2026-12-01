// Efeitos de interface sintetizados na hora (Web Audio), sem arquivos.
// Mesmo AudioContext dos cantos: só soam depois do "Toque para começar".
// Quando o cliente enviar os sons do jogo, troque aqui por buffers.

import { estaMudo, getAudioContext } from "./audio";

export type Efeito = "toque" | "escolha" | "whoosh" | "pop" | "acerto" | "folhas" | "asas" | "tchan";

let saida: GainNode | null = null;
let ruido: AudioBuffer | null = null;

function preparar(): { ctx: AudioContext; saida: GainNode } | null {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running" || estaMudo()) return null;
  if (!saida) {
    saida = ctx.createGain();
    saida.gain.value = 0.35;
    saida.connect(ctx.destination);
  }
  return { ctx, saida };
}

function bufferRuido(ctx: AudioContext): AudioBuffer {
  if (ruido) return ruido;
  const tamanho = ctx.sampleRate;
  ruido = ctx.createBuffer(1, tamanho, ctx.sampleRate);
  const dados = ruido.getChannelData(0);
  for (let i = 0; i < tamanho; i++) dados[i] = Math.random() * 2 - 1;
  return ruido;
}

/** Nota curta com envelope (ataque rápido, queda exponencial). */
function nota(ctx: AudioContext, destino: AudioNode, freq: number, inicio: number, dur: number, vol: number, tipo: OscillatorType = "sine", freqFim?: number) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(freq, inicio);
  if (freqFim) osc.frequency.exponentialRampToValueAtTime(freqFim, inicio + dur);
  g.gain.setValueAtTime(0.0001, inicio);
  g.gain.exponentialRampToValueAtTime(vol, inicio + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, inicio + dur);
  osc.connect(g).connect(destino);
  osc.start(inicio);
  osc.stop(inicio + dur + 0.02);
}

/** Sopro de ruído filtrado (vento, folhas, asas). */
function sopro(ctx: AudioContext, destino: AudioNode, inicio: number, dur: number, vol: number, de: number, ate: number, q = 0.8) {
  const fonte = ctx.createBufferSource();
  fonte.buffer = bufferRuido(ctx);
  const filtro = ctx.createBiquadFilter();
  filtro.type = "bandpass";
  filtro.Q.value = q;
  filtro.frequency.setValueAtTime(de, inicio);
  filtro.frequency.exponentialRampToValueAtTime(ate, inicio + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, inicio);
  g.gain.exponentialRampToValueAtTime(vol, inicio + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, inicio + dur);
  fonte.connect(filtro).connect(g).connect(destino);
  fonte.start(inicio, Math.random() * 0.5);
  fonte.stop(inicio + dur + 0.02);
}

/** Toca um efeito. Sem gesto, sem som ou sem Web Audio: não faz nada. */
export function sfx(efeito: Efeito): void {
  const audio = preparar();
  if (!audio) return;
  const { ctx, saida: s } = audio;
  const t = ctx.currentTime;
  switch (efeito) {
    case "toque":
      nota(ctx, s, 520, t, 0.09, 0.25, "triangle", 760);
      break;
    case "escolha":
      nota(ctx, s, 660, t, 0.12, 0.25, "triangle");
      nota(ctx, s, 990, t + 0.07, 0.18, 0.22, "triangle");
      break;
    case "pop":
      nota(ctx, s, 900, t, 0.12, 0.3, "sine", 300);
      break;
    case "whoosh":
      sopro(ctx, s, t, 0.55, 0.5, 300, 2400, 0.6);
      break;
    case "folhas":
      sopro(ctx, s, t, 0.7, 0.22, 3000, 6000, 1.2);
      sopro(ctx, s, t + 0.12, 0.5, 0.15, 4500, 2500, 1.5);
      break;
    case "asas":
      for (let i = 0; i < 4; i++) sopro(ctx, s, t + i * 0.11, 0.09, 0.3, 700, 1400, 1.2);
      break;
    case "acerto":
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => nota(ctx, s, f, t + i * 0.08, 0.35, 0.22, "triangle"));
      break;
    case "tchan":
      nota(ctx, s, 392, t, 0.5, 0.18, "sawtooth");
      nota(ctx, s, 587.33, t + 0.1, 0.6, 0.15, "triangle");
      nota(ctx, s, 783.99, t + 0.2, 0.9, 0.18, "triangle");
      break;
  }
}
