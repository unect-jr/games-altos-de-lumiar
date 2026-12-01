// Música de fundo e narração do Peter (fase 8). Módulo sem React.
// - Usa o mesmo AudioContext dos cantos (liberado no "Toque para começar").
// - Cada canal tem o próprio volume, lembrado no localStorage (opcional).
// - A música abaixa enquanto toca um canto ou uma narração; o canto interrompe a narração.
// - Sem arquivo em `data/marca.ts`, nada toca. Falha de carregamento é silenciosa.

import { falas, trilhaSonora, type MomentoNarracao } from "../data/marca";
import { assinarAudio, carregarBuffer, getAudioContext, getEstadoAudio } from "./audio";

export type CanalTrilha = "musica" | "narracao";
export type VolumesTrilha = Record<CanalTrilha, number>;

const CHAVE_VOLUMES = "aves:volumes";
const VOLUME_PADRAO: VolumesTrilha = { musica: 0.4, narracao: 1 };
/** Fração do volume da música enquanto há canto ou narração. */
const MUSICA_ABAIXADA = 0.3;
/** Constante de tempo das rampas de volume (s). */
const SUAVIDADE = 0.15;

let ganhos: Record<CanalTrilha, GainNode> | null = null;
let volumes: VolumesTrilha = lerVolumes();
let mudo = false;
/** A música já foi pedida (depois do gesto); volta sozinha ao religar o som. */
let musicaPedida = false;
let fonteMusica: AudioBufferSourceNode | null = null;
let fonteNarracao: AudioBufferSourceNode | null = null;
let geracaoMusica = 0;
let geracaoNarracao = 0;
let cantando = false;
let analisador: AnalyserNode | null = null;
let amostras: Uint8Array<ArrayBuffer> | null = null;

/** Fala mostrada no balão do narrador (com ou sem áudio). */
export type Fala = { momento: MomentoNarracao; texto: string; chave: number };
let falaAtual: Fala | null = null;
const ouvintesFala = new Set<() => void>();

const ouvintes = new Set<() => void>();

function lerVolumes(): VolumesTrilha {
  try {
    const bruto = localStorage.getItem(CHAVE_VOLUMES);
    if (!bruto) return VOLUME_PADRAO;
    const dado: unknown = JSON.parse(bruto);
    if (typeof dado !== "object" || dado === null) return VOLUME_PADRAO;
    const { musica, narracao } = dado as Record<string, unknown>;
    return {
      musica: typeof musica === "number" ? limitar(musica) : VOLUME_PADRAO.musica,
      narracao: typeof narracao === "number" ? limitar(narracao) : VOLUME_PADRAO.narracao,
    };
  } catch {
    return VOLUME_PADRAO;
  }
}

function gravarVolumes(): void {
  try {
    localStorage.setItem(CHAVE_VOLUMES, JSON.stringify(volumes));
  } catch {
    // sem localStorage: segue em memória
  }
}

function limitar(valor: number): number {
  return Math.min(1, Math.max(0, valor));
}

function garantirGanhos(): { ctx: AudioContext; ganhos: Record<CanalTrilha, GainNode> } | null {
  const ctx = getAudioContext();
  if (!ctx) return null;
  if (!ganhos) {
    ganhos = { musica: ctx.createGain(), narracao: ctx.createGain() };
    ganhos.musica.gain.value = 0;
    ganhos.musica.connect(ctx.destination);
    ganhos.narracao.connect(ctx.destination);
    // mede o volume da fala para a boca do narrador mexer só quando sai som
    analisador = ctx.createAnalyser();
    analisador.fftSize = 512;
    ganhos.narracao.connect(analisador);
    aplicarVolumes();
  }
  return { ctx, ganhos };
}

function aplicarVolumes(): void {
  const ctx = getAudioContext();
  if (!ctx || !ganhos) return;
  const abaixar = cantando || fonteNarracao !== null;
  const musica = mudo ? 0 : volumes.musica * (abaixar ? MUSICA_ABAIXADA : 1);
  ganhos.musica.gain.setTargetAtTime(musica, ctx.currentTime, SUAVIDADE);
  ganhos.narracao.gain.setTargetAtTime(mudo ? 0 : volumes.narracao, ctx.currentTime, SUAVIDADE);
}

function pararFonte(fonte: AudioBufferSourceNode | null): void {
  if (!fonte) return;
  fonte.onended = null;
  try {
    fonte.stop();
  } catch {
    // já tinha parado
  }
  fonte.disconnect();
}

async function tocarMusica(): Promise<void> {
  const src = trilhaSonora.musica;
  if (!src || mudo || fonteMusica || document.visibilityState === "hidden") return;
  const audio = garantirGanhos();
  if (!audio) return;
  const minhaGeracao = ++geracaoMusica;
  try {
    if (audio.ctx.state === "suspended") await audio.ctx.resume().catch(() => undefined);
    const buffer = await carregarBuffer(src);
    if (minhaGeracao !== geracaoMusica || mudo || fonteMusica) return;
    const fonte = audio.ctx.createBufferSource();
    fonte.buffer = buffer;
    fonte.loop = true;
    fonte.connect(audio.ganhos.musica);
    fonte.start();
    fonteMusica = fonte;
    // entra suave, a partir do silêncio
    audio.ganhos.musica.gain.setValueAtTime(0, audio.ctx.currentTime);
    aplicarVolumes();
  } catch {
    // sem música: o jogo segue normalmente
  }
}

function pararMusica(): void {
  geracaoMusica++;
  pararFonte(fonteMusica);
  fonteMusica = null;
}

/**
 * Começa a música de fundo. Chamar dentro de um gesto do usuário
 * (o "Toque para começar"), logo depois de `unlockAudio()`.
 */
export function iniciarMusica(): void {
  musicaPedida = true;
  void tocarMusica();
}

/** Toca a fala do Peter para o momento (troca a fala anterior). Sem arquivo, não faz nada. */
export function narrar(momento: MomentoNarracao): void {
  falaAtual = { momento, texto: falas[momento], chave: (falaAtual?.chave ?? 0) + 1 };
  ouvintesFala.forEach((ouvinte) => ouvinte());
  const src = trilhaSonora.narracao[momento];
  if (!src || mudo) return;
  pararNarracao();
  const audio = garantirGanhos();
  if (!audio) return;
  const minhaGeracao = geracaoNarracao;
  carregarBuffer(src)
    .then((buffer) => {
      if (minhaGeracao !== geracaoNarracao || mudo || cantando) return;
      if (audio.ctx.state !== "running") return; // ainda sem gesto: fica em silêncio
      const fonte = audio.ctx.createBufferSource();
      fonte.buffer = buffer;
      fonte.connect(audio.ganhos.narracao);
      fonte.onended = () => {
        if (fonteNarracao !== fonte) return;
        fonteNarracao = null;
        aplicarVolumes();
      };
      fonte.start();
      fonteNarracao = fonte;
      aplicarVolumes();
    })
    .catch(() => undefined);
}

/** Interrompe a narração atual (e uma que ainda esteja carregando). */
export function pararNarracao(): void {
  geracaoNarracao++;
  if (!fonteNarracao) return;
  pararFonte(fonteNarracao);
  fonteNarracao = null;
  aplicarVolumes();
}

/** Segue o botão de som geral: desligado cala música e narração. */
export function definirMudoTrilha(valor: boolean): void {
  mudo = valor;
  if (mudo) {
    pararMusica();
    pararNarracao();
  } else if (musicaPedida) {
    void tocarMusica();
  }
  aplicarVolumes();
}

export function definirVolume(canal: CanalTrilha, valor: number): void {
  volumes = { ...volumes, [canal]: limitar(valor) };
  gravarVolumes();
  aplicarVolumes();
  ouvintes.forEach((ouvinte) => ouvinte());
}

/** Para `useSyncExternalStore`. */
export function assinarVolumes(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

export function getVolumes(): VolumesTrilha {
  return volumes;
}

// Canto tocando: abaixa a música e corta a narração (o canto é a dica do jogo).
assinarAudio(() => {
  const { status } = getEstadoAudio();
  const agora = status === "tocando" || status === "carregando";
  if (agora === cantando) return;
  cantando = agora;
  if (cantando) pararNarracao();
  aplicarVolumes();
});

// Aba oculta: para tudo; ao voltar, a música recomeça.
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      pararMusica();
      pararNarracao();
    } else if (musicaPedida) {
      void tocarMusica();
    }
  });
}

/** Para `useSyncExternalStore`: a fala atual do narrador. */
export function assinarFala(ouvinte: () => void): () => void {
  ouvintesFala.add(ouvinte);
  return () => ouvintesFala.delete(ouvinte);
}

export function getFala(): Fala | null {
  return falaAtual;
}

/** Fecha o balão (e cala a fala). */
export function dispensarFala(): void {
  if (!falaAtual) return;
  falaAtual = null;
  pararNarracao();
  ouvintesFala.forEach((ouvinte) => ouvinte());
}

/** Volume da narração agora, de 0 a 1 (0 sem áudio tocando). */
export function nivelNarracao(): number {
  if (!analisador || !fonteNarracao) return 0;
  if (!amostras) amostras = new Uint8Array(analisador.fftSize);
  analisador.getByteTimeDomainData(amostras);
  let soma = 0;
  for (const v of amostras) soma += (v - 128) * (v - 128);
  return Math.min(1, Math.sqrt(soma / amostras.length) / 40);
}
