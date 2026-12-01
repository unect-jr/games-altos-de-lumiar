import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Particulas } from "../components/cena/Particulas";
import { Placa } from "../components/cena/Placa";
import { DPad } from "../components/jogo/DPad";
import { EncounterSheet, type ResultadoEncontro } from "../components/jogo/EncounterSheet";
import { LevelIntro } from "../components/jogo/LevelIntro";
import { ResumoPasseio } from "../components/jogo/ResumoPasseio";
import { Button } from "../components/ui/Button";
import { Arte } from "../components/ui/Arte";
import { IconBinoculo, IconEncerrar, IconEstrela } from "../components/ui/icons";
import { Toast } from "../components/ui/Toast";
import { ESTRELAS_NIVEL } from "../data/rotulos";
import { avesDoSite, getSite, pontoPorCodigo, SITE_PADRAO } from "../data/sites";
import type { Ave, Dificuldade, Partida, PontoObservacao, Site } from "../data/types";
import { getConquista } from "../game/conquistas";
import {
  atualizar,
  camera,
  criarEstado,
  irPara,
  posicaoVisual,
  retomar,
  segurar,
  soltar,
  soltarTudo,
  type Direcao,
  type EstadoPasseio,
  type Ponto,
} from "../game/engine";
import { criarControleEncontros, sortearEncontro, type ControleEncontros } from "../game/encontros";
import { codigoEm, MAPA_ALTURA, MAPA_LARGURA, podeAndar, tileEm } from "../game/map";
import { carregarArte } from "../game/arte";
import { lerPaleta } from "../game/paleta";
import { atualizarMascote, criarAnimMascote, criarQuadro, definirPose, poseDoPonto, quadroMascote } from "../game/mascote";
import { desenharBalao, desenharMascote } from "../game/sprites";
import { estruturaDoPonto, renderizarMapa } from "../game/tiles";
import { GameShell } from "../layouts/GameShell";
import { sfx } from "../lib/sfx";
import { narrar } from "../lib/trilhaSonora";
import { CONFIG_DIFICULDADE } from "../quiz/montarRodada";
import { useSessao } from "../store/sessao";

/** Tile base (px CSS) e quantos tiles cabem, no mínimo, no lado menor da tela. */
const TILE_BASE = 32;
const TILES_VISIVEIS = 10;
/** Duração da vinheta do binóculo antes de abrir a identificação. */
const BINOCULO_MS = 650;
const EASE = [0.22, 1, 0.36, 1] as const;
/** Voo da ave até o ponto (e de volta para longe), em ms. */
const VOO_MS = 1300;
/** Zoom da câmera: andando, parado num ponto, com ave à vista e no binóculo. */
const ZOOM = { andando: 1, ponto: 1.12, ave: 1.38, binoculo: 1.8 } as const;

/** Ave da cena (em tiles): chega voando, fica pousada e vai embora. */
type AveCena = { fase: "chegando" | "pousada" | "partindo"; t: number; de: Ponto; para: Ponto; lado: number };

/** Aproximação suave independente do frame rate. */
function aproximar(atual: number, alvo: number, dt: number, tau: number): number {
  return atual + (alvo - atual) * (1 - Math.exp(-dt / tau));
}

/** Silhueta de ave em voo ou pousada (é a dica do jogo: a forma, não as cores). */
function desenharAve(ctx: CanvasRenderingContext2D, cor: string, x: number, y: number, s: number, lado: number, asa: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(lado, 1);
  ctx.fillStyle = cor;
  // cauda
  ctx.beginPath();
  ctx.moveTo(-s * 0.7, -s * 0.05);
  ctx.lineTo(-s * 1.25, s * 0.25);
  ctx.lineTo(-s * 1.15, -s * 0.2);
  ctx.closePath();
  ctx.fill();
  // corpo e cabeça
  ctx.beginPath();
  ctx.ellipse(0, 0, s * 0.8, s * 0.48, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(s * 0.72, -s * 0.38, s * 0.36, 0, Math.PI * 2);
  ctx.fill();
  // bico
  ctx.beginPath();
  ctx.moveTo(s * 1.02, -s * 0.44);
  ctx.lineTo(s * 1.38, -s * 0.32);
  ctx.lineTo(s * 1.02, -s * 0.24);
  ctx.closePath();
  ctx.fill();
  // asa: abre e fecha (asa = -1..1); pousada fica dobrada
  ctx.beginPath();
  ctx.moveTo(-s * 0.3, -s * 0.15);
  ctx.quadraticCurveTo(-s * 0.1, -s * (0.2 + 1.1 * asa), s * 0.45, -s * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Ponte entre o React e o loop do Canvas (lido a cada quadro). */
type Cena = {
  /** Balão "!" sobre o mascote. */
  balao: boolean;
  /** Mascote com o binóculo nos olhos. */
  binoculo: boolean;
  /** Pedido do React para a ave ir embora. */
  partir: boolean;
};

const TECLAS: Record<string, Direcao> = {
  ArrowUp: "cima",
  ArrowDown: "baixo",
  ArrowLeft: "esquerda",
  ArrowRight: "direita",
  w: "cima",
  s: "baixo",
  a: "esquerda",
  d: "direita",
};

function direcaoDaTecla(e: KeyboardEvent): Direcao | undefined {
  return TECLAS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
}

const VIZINHOS = [
  [0, -1],
  [1, 0],
  [-1, 0],
  [0, 1],
] as const;

/**
 * Tile para onde o toque leva: o próprio tile se for andável; se tocou na
 * estrutura de um ponto (comedouro, hide...), o ponto ao lado.
 */
function direcaoPara(dx: number, dy: number): Direcao {
  if (dx > 0) return "direita";
  if (dx < 0) return "esquerda";
  return dy < 0 ? "cima" : "baixo";
}

function destinoDoToque(x: number, y: number): { x: number; y: number } | null {
  if (podeAndar(x, y)) return { x, y };
  for (const [dx, dy] of VIZINHOS) {
    if (codigoEm(x + dx, y + dy)) return { x: x + dx, y: y + dy };
  }
  return null;
}

/** Vinheta circular de binóculo que fecha sobre o mapa. */
function VinhetaBinoculo() {
  return (
    <motion.svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="pointer-events-none absolute inset-0 z-10 size-full"
    >
      <defs>
        <mask id="mascara-binoculo">
          <rect width="100" height="100" fill="white" />
          {[38, 62].map((cx) => (
            <motion.circle
              key={cx}
              cx={cx}
              cy="50"
              fill="black"
              initial={{ r: 90 }}
              animate={{ r: 17 }}
              transition={{ duration: BINOCULO_MS / 1000, ease: EASE }}
            />
          ))}
        </mask>
      </defs>
      <rect width="100" height="100" className="fill-mata-950" mask="url(#mascara-binoculo)" />
    </motion.svg>
  );
}

type MapaPasseioProps = {
  estado: EstadoPasseio;
  controle: ControleEncontros;
  site: Site;
  dificuldade: Dificuldade;
  sequencia: number;
  onResultado: (resultado: ResultadoEncontro) => void;
  onTrocarNivel: () => void;
  onEncerrar: () => void;
  /** Conquista recém-ganha (toast no topo). */
  aviso: { texto: string; chave: number } | null;
};

function MapaPasseio({
  estado,
  controle,
  site,
  dificuldade,
  sequencia,
  onResultado,
  onTrocarNivel,
  onEncerrar,
  aviso,
}: MapaPasseioProps) {
  const { progresso, visitarPonto } = useSessao();
  const areaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [encontro, setEncontro] = useState<{ ave: Ave; chave: number } | null>(null);
  /** Ave avistada no ponto: balão "!" + Binóculo / Deixar voar. */
  const [avistamento, setAvistamento] = useState<Ave | null>(null);
  const [observando, setObservando] = useState(false);
  const cenaRef = useRef<Cena>({ balao: false, binoculo: false, partir: false });
  /** Ave voando até o ponto (as faixas de cinema já entram). */
  const [chegando, setChegando] = useState(false);
  const binoculoRef = useRef<HTMLButtonElement>(null);
  /** Ponto onde o mascote está parado (mostra a plaquinha). */
  const [pontoAtual, setPontoAtual] = useState<PontoObservacao | null>(null);
  const avesSite = avesDoSite(site);
  const descobertas = avesSite.filter((ave) => ave.id in progresso.descobertas).length;

  useEffect(() => {
    const area = areaRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!area || !canvas || !ctx) return;

    const paleta = lerPaleta();
    const anim = criarAnimMascote();
    const quadroAnim = criarQuadro();
    const tipoDoPonto = (codigo: string) => pontoPorCodigo(site, codigo)?.tipo;
    const cena = cenaRef.current;

    // Tudo em pixels do aparelho (já escalado pelo devicePixelRatio).
    let t = TILE_BASE;
    let mapa: HTMLCanvasElement | null = null;
    let raf = 0;
    let ultimo = 0;
    let ativo = true;
    /** O mapa só é renderizado com os sprites prontos. */
    let arteOk = false;
    /** Destino do toque (marquinha no chão até chegar). */
    let alvo: Ponto | null = null;
    /** Dígito do ponto onde o mascote está parado ("" = nenhum). */
    let codigoParado = "";
    /** Tempo (ms) desde que o balão "!" apareceu. */
    let tempoBalao = 0;
    const pos: Ponto = { x: 0, y: 0 };
    const cam: Ponto = { x: 0, y: 0 };
    const camAlvo: Ponto = { x: 0, y: 0 };
    const foco: Ponto = { x: 0, y: 0 };
    const posAve: Ponto = { x: 0, y: 0 };
    let camPronta = false;
    let zoom = 1;
    let tempo = 0;
    let ave: AveCena | null = null;
    /** Ave sorteada, revelada ao React quando pousa. */
    let avePendente: Ave | null = null;
    let luz: CanvasGradient | null = null;
    let vinheta: CanvasGradient | null = null;
    /** Tiles de água (lago e rio), para os brilhos do sol. */
    const aguas: Ponto[] = [];
    for (let y = 0; y < MAPA_ALTURA; y++) {
      for (let x = 0; x < MAPA_LARGURA; x++) {
        const tipo = tileEm(x, y);
        if (tipo === "lago" || tipo === "rio") aguas.push({ x, y });
      }
    }

    /** Plaquinha: só quando o mascote para num ponto (passar direto não conta). */
    function conferirPonto() {
      const codigo = estado.progresso >= 1 ? (codigoEm(estado.x, estado.y) ?? "") : "";
      if (codigo === codigoParado) return;
      codigoParado = codigo;
      const ponto = codigo ? (pontoPorCodigo(site, codigo) ?? null) : null;
      if (ponto) {
        // Pose do ponto, virado para a estrutura (ou a água); na plataforma, de frente.
        definirPose(anim, poseDoPonto(ponto.tipo));
        const ao = estruturaDoPonto(ponto.tipo, estado.x, estado.y);
        estado.direcao = ao ? direcaoPara(ao.x - estado.x, ao.y - estado.y) : "baixo";
      } else {
        definirPose(anim, "normal");
      }
      if (!ativo) return;
      setPontoAtual(ponto);
      if (!ponto) {
        controle.sorteadoEm = "";
        return;
      }
      visitarPonto(ponto.id);
      // Um sorteio por parada (voltar da troca de nível não sorteia de novo).
      if (controle.sorteadoEm === codigo) return;
      controle.sorteadoEm = codigo;
      const sorteada = sortearEncontro(ponto, controle);
      if (!sorteada) return;
      estado.pausado = true;
      soltarTudo(estado);
      alvo = null;
      // A ave chega voando de fora da tela e pousa na estrutura do ponto (ou perto do mascote).
      const casa = estruturaDoPonto(ponto.tipo, estado.x, estado.y);
      const para = casa ? { x: casa.x + 0.5, y: casa.y + 0.25 } : { x: estado.x + 0.95, y: estado.y + 0.1 };
      const lado = Math.random() < 0.5 ? -1 : 1;
      ave = { fase: "chegando", t: 0, de: { x: para.x - lado * 7, y: para.y - 6 }, para, lado };
      avePendente = sorteada;
      setChegando(true);
      sfx("asas");
    }

    /** Avança o voo da ave; ao pousar, mostra o "!" e libera o Binóculo. */
    function atualizarAve(dt: number) {
      if (cena.partir) {
        cena.partir = false;
        if (ave && ave.fase !== "partindo") {
          const de = { ...ave.para };
          ave = { fase: "partindo", t: 0, de, para: { x: de.x + ave.lado * 8, y: de.y - 7 }, lado: ave.lado };
          sfx("asas");
        }
      }
      if (!ave) return;
      ave.t += dt;
      if (ave.fase === "chegando" && ave.t >= VOO_MS) {
        ave.fase = "pousada";
        ave.t = 0;
        cena.balao = true;
        tempoBalao = 0;
        sfx("pop");
        if (ativo && avePendente) {
          setChegando(false);
          setAvistamento(avePendente);
          narrar("aveAvistada");
        }
        avePendente = null;
      } else if (ave.fase === "partindo" && ave.t >= VOO_MS) {
        ave = null;
      }
    }

    /** Posição da ave (tiles) em `saida`; retorna a abertura da asa agora. */
    function poseAve(a: AveCena, saida: Ponto): number {
      if (a.fase === "pousada") {
        // pulinhos de vez em quando
        const pulo = Math.max(0, Math.sin(a.t / 260)) ** 8 * 0.18;
        saida.x = a.para.x;
        saida.y = a.para.y - pulo;
        return pulo > 0.02 ? 0.4 : -0.05;
      }
      const k = Math.min(a.t / VOO_MS, 1);
      const e = a.fase === "chegando" ? 1 - (1 - k) ** 3 : k * k * k;
      saida.x = a.de.x + (a.para.x - a.de.x) * e;
      saida.y = a.de.y + (a.para.y - a.de.y) * e - Math.sin(Math.PI * e) * 1.2;
      // bate rápido; plana um pouco antes de pousar
      return a.fase === "chegando" && k > 0.75 ? 0.55 : Math.sin(a.t / 45);
    }

    function redimensionar() {
      if (!area || !canvas) return;
      const { width, height } = area.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const tileCss = Math.max(TILE_BASE, Math.floor(Math.min(width, height) / TILES_VISIVEIS));
      if (ctx) {
        // luz do sol vindo do alto à esquerda e vinheta nas bordas (espaço da tela)
        luz = ctx.createLinearGradient(0, 0, canvas.width * 0.7, canvas.height * 0.8);
        luz.addColorStop(0, "rgb(255 236 170 / 0.22)");
        luz.addColorStop(1, "rgb(255 236 170 / 0)");
        const r = Math.hypot(canvas.width, canvas.height) / 2;
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        vinheta = ctx.createRadialGradient(cx, cy, r * 0.45, cx, cy, r);
        vinheta.addColorStop(0, "rgb(14 38 25 / 0)");
        vinheta.addColorStop(1, "rgb(14 38 25 / 0.5)");
      }
      const novoT = Math.round(tileCss * dpr);
      if (arteOk && (novoT !== t || !mapa)) {
        t = novoT;
        mapa = renderizarMapa(paleta, t, tipoDoPonto);
      }
    }

    function desenhar(dt: number) {
      if (!ctx || !canvas || !mapa) return;
      posicaoVisual(estado, pos);
      const asa = ave ? poseAve(ave, posAve) : 0;
      const aveFicando = ave !== null && ave.fase !== "partindo";

      // Câmera de cinema: aproxima no ponto, mais com a ave e mais ainda no binóculo; enquadra mascote e ave.
      const zoomAlvo = cena.binoculo ? ZOOM.binoculo : aveFicando ? ZOOM.ave : codigoParado ? ZOOM.ponto : ZOOM.andando;
      zoom = camPronta ? aproximar(zoom, zoomAlvo, dt, 320) : zoomAlvo;
      foco.x = aveFicando ? (pos.x + posAve.x - 0.5) / 2 : pos.x;
      foco.y = aveFicando ? (pos.y + posAve.y) / 2 : pos.y;
      const vw = canvas.width / zoom;
      const vh = canvas.height / zoom;
      camera(foco, t, vw, vh, camAlvo);
      if (camPronta) {
        cam.x = aproximar(cam.x, camAlvo.x, dt, 140);
        cam.y = aproximar(cam.y, camAlvo.y, dt, 140);
      } else {
        cam.x = camAlvo.x;
        cam.y = camAlvo.y;
        camPronta = true;
      }

      ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
      ctx.fillStyle = paleta.mata950;
      ctx.fillRect(0, 0, vw, vh);
      ctx.drawImage(mapa, -cam.x, -cam.y);

      // Brilhos de sol na água: acendem e apagam em tiles que vão mudando.
      for (let i = 0; i < 18 && aguas.length > 0; i++) {
        const ciclo = (tempo / 1000 + i * 0.53) / 1.7;
        const vida = ciclo % 1;
        const tile = aguas[(((i * 7919 + Math.floor(ciclo) * 131) % aguas.length) + aguas.length) % aguas.length];
        const gx = (tile.x + 0.2 + ((i * 37) % 60) / 100) * t - cam.x;
        const gy = (tile.y + 0.2 + ((i * 53) % 60) / 100) * t - cam.y;
        const a = Math.sin(Math.PI * vida);
        const r = t * 0.09 * a;
        ctx.fillStyle = `rgb(240 255 250 / ${0.85 * a})`;
        ctx.beginPath();
        ctx.moveTo(gx - r * 2, gy);
        ctx.lineTo(gx, gy - r * 0.6);
        ctx.lineTo(gx + r * 2, gy);
        ctx.lineTo(gx, gy + r * 0.6);
        ctx.closePath();
        ctx.fill();
      }

      // Marquinha do destino do toque.
      if (alvo) {
        ctx.strokeStyle = paleta.creme50;
        ctx.lineWidth = Math.max(2, t * 0.06);
        ctx.setLineDash([t * 0.1, t * 0.08]);
        ctx.beginPath();
        ctx.arc(alvo.x * t - cam.x + t / 2, alvo.y * t - cam.y + t / 2, t * 0.36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Mascote: pés no fundo do tile, mais alto quando sobe na plataforma.
      quadroMascote(anim, estado.passos + (estado.progresso < 1 ? estado.progresso : 0), quadroAnim);
      const baseX = Math.round(pos.x * t - cam.x + t / 2);
      const baseY = Math.round(pos.y * t - cam.y + t * (0.94 - quadroAnim.elevacao));
      desenharMascote(ctx, paleta, t, baseX, baseY, estado.direcao, quadroAnim);

      // Ave: sombra no chão (cresce e some com a altura) + silhueta
      if (ave) {
        const k = Math.min(ave.t / VOO_MS, 1);
        const altura = ave.fase === "pousada" ? 0 : ave.fase === "chegando" ? 1 - k : k;
        const chaoY = (ave.fase === "partindo" ? ave.de.y : ave.para.y) * t - cam.y + t * 0.55;
        ctx.fillStyle = `rgb(14 38 25 / ${0.25 * (1 - altura * 0.7)})`;
        ctx.beginPath();
        ctx.ellipse(posAve.x * t - cam.x, chaoY, t * 0.22 * (1 + altura), t * 0.07 * (1 + altura), 0, 0, Math.PI * 2);
        ctx.fill();
        const lado = ave.fase === "pousada" ? (pos.x < posAve.x ? -1 : 1) : ave.lado;
        desenharAve(ctx, paleta.mata950, posAve.x * t - cam.x, posAve.y * t - cam.y, t * 0.26, lado, asa);
      }

      // Balão "!": surge com um "pop" e fica pulando de leve.
      if (cena.balao) {
        const s = Math.min(tempoBalao / 220, 1);
        const pop = s * (1.25 - 0.25 * s);
        const pulo = Math.sin(tempoBalao / 180) * t * 0.05;
        desenharBalao(ctx, paleta, baseX, baseY - t * 1.28 + pulo, t, pop);
      }

      // Sombras de nuvens passando devagar pelo mapa.
      for (let i = 0; i < 3; i++) {
        const raio = t * (4 + i * 1.5);
        const largura = MAPA_LARGURA * t + raio * 2;
        const cx = ((tempo * t * (0.00035 + i * 0.00012) + i * largura * 0.37) % largura) - raio - cam.x;
        const cy = (2.5 + i * 5.2) * t - cam.y;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, raio);
        g.addColorStop(0, "rgb(14 38 25 / 0.16)");
        g.addColorStop(1, "rgb(14 38 25 / 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(cx, cy, raio, raio * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Luz do sol e vinheta, na tela
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (luz) {
        ctx.fillStyle = luz;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      if (vinheta) {
        ctx.fillStyle = vinheta;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }

    function quadro(agora: number) {
      // O carimbo do rAF pode vir antes do performance.now() do início: nunca deixa o dt negativo.
      const dt = Math.max(0, Math.min(agora - ultimo, 50));
      ultimo = agora;
      tempo += dt;
      atualizar(estado, dt);
      if (alvo && estado.progresso >= 1 && estado.rota.length === 0) alvo = null;
      conferirPonto();
      atualizarAve(dt);
      tempoBalao = cena.balao ? tempoBalao + dt : 0;
      if (anim.binoculo !== cena.binoculo) definirPose(anim, anim.pose, cena.binoculo);
      // O mascote respira e pisca parado, então redesenha todo quadro.
      atualizarMascote(anim, dt, estado.progresso < 1);
      desenhar(dt);
      raf = requestAnimationFrame(quadro);
    }

    function iniciarLoop() {
      cancelAnimationFrame(raf);
      ultimo = performance.now();
      raf = requestAnimationFrame(quadro);
    }

    function aoMudarVisibilidade() {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        soltarTudo(estado);
      } else {
        iniciarLoop();
      }
    }

    function aoApertar(e: KeyboardEvent) {
      if (estado.pausado) return;
      const direcao = direcaoDaTecla(e);
      if (!direcao) return;
      e.preventDefault();
      if (!e.repeat) {
        segurar(estado, direcao);
        alvo = null;
      }
    }

    /** Toque/clique no mapa: o mascote vai sozinho até lá pela trilha. */
    function aoTocarMapa(e: PointerEvent) {
      if (!canvas || estado.pausado) return;
      const rect = canvas.getBoundingClientRect();
      const escala = canvas.width / rect.width;
      const x = Math.floor(((e.clientX - rect.left) * escala / zoom + cam.x) / t);
      const y = Math.floor(((e.clientY - rect.top) * escala / zoom + cam.y) / t);
      const destino = destinoDoToque(x, y);
      if (destino && irPara(estado, destino.x, destino.y)) {
        alvo = estado.rota.length > 0 || estado.progresso < 1 ? destino : null;
      }
    }

    function aoSoltar(e: KeyboardEvent) {
      const direcao = direcaoDaTecla(e);
      if (direcao) soltar(estado, direcao);
    }

    function aoPerderFoco() {
      soltarTudo(estado);
    }

    const observador = new ResizeObserver(redimensionar);
    observador.observe(area);
    redimensionar();
    void carregarArte().then(() => {
      if (!ativo) return;
      arteOk = true;
      mapa = null;
      redimensionar();
    });

    canvas.addEventListener("pointerdown", aoTocarMapa);
    window.addEventListener("keydown", aoApertar);
    window.addEventListener("keyup", aoSoltar);
    window.addEventListener("blur", aoPerderFoco);
    document.addEventListener("visibilitychange", aoMudarVisibilidade);
    if (!document.hidden) iniciarLoop();

    return () => {
      ativo = false;
      cancelAnimationFrame(raf);
      observador.disconnect();
      canvas.removeEventListener("pointerdown", aoTocarMapa);
      window.removeEventListener("keydown", aoApertar);
      window.removeEventListener("keyup", aoSoltar);
      window.removeEventListener("blur", aoPerderFoco);
      document.removeEventListener("visibilitychange", aoMudarVisibilidade);
      soltarTudo(estado);
      retomar(estado);
    };
  }, [estado, controle, site, visitarPonto]);

  useEffect(() => {
    if (avistamento && !observando) binoculoRef.current?.focus();
  }, [avistamento, observando]);

  // Binóculo: a vinheta fecha e, em seguida, abre a identificação.
  useEffect(() => {
    if (!observando || !avistamento) return;
    const timer = window.setTimeout(() => {
      setObservando(false);
      setEncontro({ ave: avistamento, chave: Date.now() });
    }, BINOCULO_MS);
    return () => window.clearTimeout(timer);
  }, [observando, avistamento]);

  function usarBinoculo() {
    cenaRef.current.balao = false;
    cenaRef.current.binoculo = true;
    sfx("whoosh");
    setObservando(true);
  }

  /** Fim do avistamento: o mascote abaixa o binóculo e pode andar de novo. */
  function liberar() {
    cenaRef.current.balao = false;
    cenaRef.current.binoculo = false;
    cenaRef.current.partir = true;
    setAvistamento(null);
    retomar(estado);
  }

  function fecharEncontro(resultado: ResultadoEncontro) {
    setEncontro(null);
    liberar();
    onResultado(resultado);
  }

  return (
    <div ref={areaRef} className="relative mb-2 flex-1 overflow-hidden rounded-cartao border-3 border-tinta bg-mata-950 shadow-[0_5px_0_var(--color-tinta)]">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Mapa do ${site.nome} visto de cima. Toque numa trilha ou num ponto de observação para ir até lá, ou use as setas.`}
        className={`absolute inset-0 size-full touch-none ${observando ? "anim-foco" : ""}`}
      />
      <Particulas polen={14} folhas={4} />

      {/* Faixas de cinema enquanto a ave chega e fica à vista */}
      <AnimatePresence>
        {(chegando || (avistamento && !encontro)) && (
          <>
            <motion.div
              key="faixa-cima"
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[11%] bg-black/90"
              initial={{ y: "-100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-100%" }}
              transition={{ duration: 0.5, ease: EASE }}
            />
            <motion.div
              key="faixa-baixo"
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[11%] bg-black/90"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.5, ease: EASE }}
            />
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pontoAtual && !encontro && !observando && !chegando && !avistamento && (
          <motion.div
            key={pontoAtual.id}
            role="status"
            initial={{ opacity: 0, y: -16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 400, damping: 26 }}
            className="pointer-events-none absolute inset-x-0 top-20 z-20 mx-auto w-fit max-w-[80%]"
          >
            <Placa pendurada>
              <span className="font-titulo text-botao font-semibold">{pontoAtual.nome}</span>
            </Placa>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{observando && <VinhetaBinoculo key="vinheta" />}</AnimatePresence>

      <div className="pointer-events-none absolute inset-x-3 top-3 z-50 flex justify-center">
        <AnimatePresence>
          {aviso && <Toast key={aviso.chave} mensagem={aviso.texto} tipo="conquista" />}
        </AnimatePresence>
      </div>

      {encontro ? (
        <EncounterSheet
          key={encontro.chave}
          ave={encontro.ave}
          dificuldade={dificuldade}
          sequencia={sequencia}
          onFim={fecharEncontro}
        />
      ) : avistamento ? (
        !observando && (
          <motion.div
            role="group"
            aria-label="Uma ave apareceu! Use o binóculo para ver quem é."
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="madeira absolute inset-x-3 bottom-3 z-20 mx-auto flex max-w-md flex-col gap-2 rounded-cartao p-3 pt-2"
          >
            <div className="flex items-center justify-center gap-2">
              <Arte nome="binoculo" className="anim-flutuar -my-3 size-16 shrink-0" />
              <p className="titulo-jogo text-subtitulo [-webkit-text-stroke-width:4px]">Uma ave apareceu!</p>
            </div>
            <div className="flex gap-2">
              <Button ref={binoculoRef} onClick={usarBinoculo} className="flex-1">
                <IconBinoculo className="size-7" /> Binóculo
              </Button>
              <Button variante="secundario" onClick={liberar} className="flex-1">
                Deixar voar
              </Button>
            </div>
          </motion.div>
        )
      ) : chegando ? null : (
        <>
          <div className="absolute inset-x-3 top-3 z-20 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTrocarNivel}
              aria-label={`Nível ${CONFIG_DIFICULDADE[dificuldade].rotulo}. Trocar nível`}
              className="botao-cartoon inline-flex min-h-toque items-center gap-1.5 rounded-full bg-creme-50 px-4 font-titulo text-botao font-semibold text-mata-900"
            >
              <span aria-hidden className="flex text-canario [filter:drop-shadow(0_1.5px_0_var(--color-tinta))]">
                {[1, 2, 3].map((n) => (
                  <IconEstrela key={n} cheia={n <= ESTRELAS_NIVEL[dificuldade]} className="size-5" />
                ))}
              </span>
              {CONFIG_DIFICULDADE[dificuldade].rotulo}
            </button>
            <span
              aria-label={`Álbum: ${descobertas} de ${avesSite.length} aves`}
              className="selo inline-flex min-h-toque items-center gap-1 rounded-full bg-mata-900 py-1 pr-4 pl-1 font-titulo text-botao font-semibold text-creme-50"
            >
              <Arte nome="album" className="size-11" /> {descobertas}/{avesSite.length}
            </span>
            <button
              type="button"
              onClick={onEncerrar}
              className="botao-cartoon ml-auto inline-flex min-h-toque items-center gap-2 rounded-full bg-terracota px-4 font-titulo text-botao font-semibold text-creme-50 [text-shadow:0_2px_0_rgb(31_42_34/0.45)]"
            >
              <IconEncerrar className="size-6" /> Encerrar
            </button>
          </div>
          <DPad
            className="absolute right-3 bottom-3 z-20"
            onSegurar={(direcao) => segurar(estado, direcao)}
            onSoltar={(direcao) => soltar(estado, direcao)}
          />
        </>
      )}
    </div>
  );
}

export function Passeio() {
  const {
    progresso,
    siteId,
    partida,
    definirDificuldade,
    somarRodada,
    iniciarPartida,
    registrarNaPartida,
    encerrarPartida,
  } = useSessao();
  const navigate = useNavigate();
  const site = getSite(siteId ?? SITE_PADRAO);
  const [etapa, setEtapa] = useState<"nivel" | "mapa">("nivel");
  // posição e contadores sobrevivem à troca de nível
  const [estado, setEstado] = useState(criarEstado);
  const [controle, setControle] = useState(criarControleEncontros);
  const [sequencia, setSequencia] = useState(0);
  /** Passeio encerrado (mostra o resumo). */
  const [fim, setFim] = useState<Partida | null>(null);
  const pontos = partida?.pontos ?? 0;

  // Toast de conquista: compara com quantas já foram avisadas (ajuste durante o render).
  const qtdConquistas = partida?.conquistas.length ?? 0;
  const [avisadas, setAvisadas] = useState(qtdConquistas);
  const [aviso, setAviso] = useState<{ texto: string; chave: number } | null>(null);
  if (qtdConquistas !== avisadas) {
    setAvisadas(qtdConquistas);
    const nomes = (partida?.conquistas.slice(avisadas) ?? []).flatMap((id) => getConquista(id)?.nome ?? []);
    if (nomes.length > 0) setAviso({ texto: `Conquista: ${nomes.join(" e ")}!`, chave: qtdConquistas });
  }

  useEffect(() => {
    if (!aviso) return;
    const timer = window.setTimeout(() => setAviso(null), 3000);
    return () => window.clearTimeout(timer);
  }, [aviso]);

  // Passeio novo ao entrar (ou ao trocar de site); no resumo, espera "Passear de novo".
  useEffect(() => {
    if (fim) return;
    if (!partida || partida.siteId !== site.id) iniciarPartida();
  }, [fim, partida, site.id, iniciarPartida]);

  function encerrar() {
    if (!partida) return;
    setFim(partida);
    setAviso(null);
    encerrarPartida();
    narrar("fimPasseio");
  }

  function passearDeNovo() {
    setEstado(criarEstado());
    setControle(criarControleEncontros());
    setSequencia(0);
    setEtapa("nivel");
    setFim(null);
  }

  function aoResultado(resultado: ResultadoEncontro) {
    if (resultado.tipo === "registrou") {
      const novaSequencia = resultado.dePrimeira ? sequencia + 1 : 0;
      setSequencia(novaSequencia);
      registrarNaPartida(resultado.aveId, resultado.pontos, novaSequencia);
      somarRodada(resultado.pontos, novaSequencia);
      narrar("acertou");
    } else if (resultado.tipo === "voou") {
      setSequencia(0);
    }
  }

  return (
    <GameShell titulo="Passeio" pontos={etapa === "mapa" && !fim ? pontos : undefined}>
      {fim ? (
        <ResumoPasseio
          partida={fim}
          site={site}
          onVerRanking={() => navigate("/ranking")}
          onPassearDeNovo={passearDeNovo}
        />
      ) : etapa === "nivel" ? (
        <LevelIntro
          icone={<Arte nome="mascote" className="anim-flutuar h-36" />}
          pergunta="Vamos passear!"
          texto="Ande pelas trilhas e visite os pontos de observação. Toque no mapa para ir até lá."
          dificuldade={progresso.dificuldade}
          onMudarDificuldade={definirDificuldade}
          onComecar={() => {
            setEtapa("mapa");
            narrar("passeio");
          }}
          rotuloComecar={pontos > 0 ? "Continuar" : "Começar"}
        />
      ) : (
        <MapaPasseio
          estado={estado}
          controle={controle}
          site={site}
          dificuldade={progresso.dificuldade}
          sequencia={sequencia}
          onResultado={aoResultado}
          onTrocarNivel={() => setEtapa("nivel")}
          onEncerrar={encerrar}
          aviso={aviso}
        />
      )}
    </GameShell>
  );
}
