import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { DPad } from "../components/jogo/DPad";
import { EncounterSheet, type ResultadoEncontro } from "../components/jogo/EncounterSheet";
import { LevelIntro } from "../components/jogo/LevelIntro";
import { IconAlbum, IconPasseio } from "../components/ui/icons";
import { aves } from "../data/aves";
import { getSite, pontoPorCodigo, SITE_PADRAO } from "../data/sites";
import type { Ave, Dificuldade, PontoObservacao, Site } from "../data/types";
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
import { codigoEm, podeAndar } from "../game/map";
import { lerPaleta } from "../game/paleta";
import { criarSprites, spritesProntos, SPRITE_ALTURA } from "../game/sprites";
import { renderizarMapa } from "../game/tiles";
import { GameShell } from "../layouts/GameShell";
import { CONFIG_DIFICULDADE } from "../quiz/montarRodada";
import { useSessao } from "../store/sessao";

/** Tile base (px CSS) e quantos tiles cabem, no mínimo, no lado menor da tela. */
const TILE_BASE = 32;
const TILES_VISIVEIS = 10;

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
function destinoDoToque(x: number, y: number): { x: number; y: number } | null {
  if (podeAndar(x, y)) return { x, y };
  for (const [dx, dy] of VIZINHOS) {
    if (codigoEm(x + dx, y + dy)) return { x: x + dx, y: y + dy };
  }
  return null;
}

type MapaPasseioProps = {
  estado: EstadoPasseio;
  site: Site;
  dificuldade: Dificuldade;
  sequencia: number;
  onResultado: (resultado: ResultadoEncontro) => void;
  onTrocarNivel: () => void;
};

function MapaPasseio({ estado, site, dificuldade, sequencia, onResultado, onTrocarNivel }: MapaPasseioProps) {
  const { progresso, visitarPonto } = useSessao();
  const areaRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [encontro, setEncontro] = useState<{ ave: Ave; chave: number } | null>(null);
  /** Ponto onde o mascote está parado (mostra a plaquinha). */
  const [pontoAtual, setPontoAtual] = useState<PontoObservacao | null>(null);
  const descobertas = Object.keys(progresso.descobertas).length;

  useEffect(() => {
    const area = areaRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!area || !canvas || !ctx) return;

    const paleta = lerPaleta();
    const sprites = criarSprites(paleta);
    const tipoDoPonto = (codigo: string) => pontoPorCodigo(site, codigo)?.tipo;

    // Tudo em pixels do aparelho (já escalado pelo devicePixelRatio).
    let t = TILE_BASE;
    let mapa: HTMLCanvasElement | null = null;
    let precisaDesenhar = true;
    let raf = 0;
    let ultimo = 0;
    let ativo = true;
    /** Destino do toque (marquinha no chão até chegar). */
    let alvo: Ponto | null = null;
    /** Dígito do ponto onde o mascote está parado ("" = nenhum). */
    let codigoParado = "";
    const pos: Ponto = { x: 0, y: 0 };
    const cam: Ponto = { x: 0, y: 0 };

    /** Plaquinha: só quando o mascote para num ponto (passar direto não conta). */
    function conferirPonto() {
      const codigo = estado.progresso >= 1 ? (codigoEm(estado.x, estado.y) ?? "") : "";
      if (codigo === codigoParado) return;
      codigoParado = codigo;
      const ponto = codigo ? (pontoPorCodigo(site, codigo) ?? null) : null;
      if (!ativo) return;
      setPontoAtual(ponto);
      if (ponto) visitarPonto(ponto.id);
    }

    function redimensionar() {
      if (!area || !canvas) return;
      const { width, height } = area.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const tileCss = Math.max(TILE_BASE, Math.floor(Math.min(width, height) / TILES_VISIVEIS));
      const novoT = Math.round(tileCss * dpr);
      if (novoT !== t || !mapa) {
        t = novoT;
        mapa = renderizarMapa(paleta, t, tipoDoPonto);
      }
      precisaDesenhar = true;
    }

    function desenhar() {
      if (!ctx || !canvas || !mapa) return;
      posicaoVisual(estado, pos);
      camera(pos, t, canvas.width, canvas.height, cam);

      ctx.fillStyle = paleta.mata950;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(mapa, -cam.x, -cam.y);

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

      // Personagem: base no pé do tile, com balanço leve enquanto anda.
      const andando = estado.progresso < 1;
      const fase = Math.sin(estado.progresso * Math.PI);
      const pulo = andando ? fase * t * 0.07 : 0;
      const giro = andando ? fase * 0.07 * (estado.passos % 2 === 0 ? 1 : -1) : 0;
      const larguraSprite = t;
      const alturaSprite = t * SPRITE_ALTURA;
      const baseX = Math.round(pos.x * t - cam.x + t / 2);
      const baseY = Math.round(pos.y * t - cam.y + t - pulo);
      const img =
        estado.direcao === "cima" ? sprites.cima : estado.direcao === "baixo" ? sprites.baixo : sprites.lado;

      ctx.save();
      ctx.translate(baseX, baseY);
      ctx.rotate(giro);
      if (estado.direcao === "direita") ctx.scale(-1, 1);
      ctx.drawImage(img, -larguraSprite / 2, -alturaSprite, larguraSprite, alturaSprite);
      ctx.restore();
    }

    function quadro(agora: number) {
      const dt = Math.min(agora - ultimo, 50);
      ultimo = agora;
      if (atualizar(estado, dt)) precisaDesenhar = true;
      if (alvo && estado.progresso >= 1 && estado.rota.length === 0) {
        alvo = null;
        precisaDesenhar = true;
      }
      conferirPonto();
      if (precisaDesenhar) {
        desenhar();
        precisaDesenhar = false;
      }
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
        precisaDesenhar = true;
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
      const x = Math.floor(((e.clientX - rect.left) * escala + cam.x) / t);
      const y = Math.floor(((e.clientY - rect.top) * escala + cam.y) / t);
      const destino = destinoDoToque(x, y);
      if (destino && irPara(estado, destino.x, destino.y)) {
        alvo = estado.rota.length > 0 || estado.progresso < 1 ? destino : null;
        precisaDesenhar = true;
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
    spritesProntos(sprites)
      .catch(() => undefined)
      .then(() => {
        if (ativo) precisaDesenhar = true;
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
  }, [estado, site, visitarPonto]);

  function fecharEncontro(resultado: ResultadoEncontro) {
    setEncontro(null);
    retomar(estado);
    onResultado(resultado);
  }

  return (
    <div ref={areaRef} className="relative mb-2 flex-1 overflow-hidden rounded-cartao bg-mata-950 shadow-cartao">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Mapa do ${site.nome} visto de cima. Toque numa trilha ou num ponto de observação para ir até lá, ou use as setas.`}
        className="absolute inset-0 size-full touch-none"
      />

      <AnimatePresence>
        {pontoAtual && !encontro && (
          <motion.div
            key={pontoAtual.id}
            role="status"
            initial={{ opacity: 0, y: -16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 400, damping: 26 }}
            className="pointer-events-none absolute inset-x-0 top-20 mx-auto w-fit max-w-[80%] rounded-cartao border-4 border-madeira-escura bg-madeira px-5 py-2 text-center font-titulo text-botao font-semibold text-creme-50 shadow-cartao"
          >
            {pontoAtual.nome}
          </motion.div>
        )}
      </AnimatePresence>

      {encontro ? (
        <EncounterSheet
          key={encontro.chave}
          ave={encontro.ave}
          dificuldade={dificuldade}
          sequencia={sequencia}
          onFim={fecharEncontro}
        />
      ) : (
        <>
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTrocarNivel}
              aria-label={`Nível ${CONFIG_DIFICULDADE[dificuldade].rotulo}. Trocar nível`}
              className="inline-flex min-h-toque items-center rounded-full bg-creme-50 px-4 font-titulo text-botao font-semibold text-mata-900 shadow-botao active:shadow-botao-pressionado"
            >
              {CONFIG_DIFICULDADE[dificuldade].rotulo}
            </button>
            <span
              aria-label={`Álbum: ${descobertas} de ${aves.length} aves`}
              className="inline-flex min-h-toque items-center gap-2 rounded-full bg-mata-900/85 px-4 font-titulo text-botao font-semibold text-creme-50"
            >
              <IconAlbum className="size-6" /> {descobertas}/{aves.length}
            </span>
          </div>
          <DPad
            className="absolute right-3 bottom-3"
            onSegurar={(direcao) => segurar(estado, direcao)}
            onSoltar={(direcao) => soltar(estado, direcao)}
          />
        </>
      )}
    </div>
  );
}

export function Passeio() {
  const { progresso, siteId, definirDificuldade, somarRodada } = useSessao();
  const site = getSite(siteId ?? SITE_PADRAO);
  const [etapa, setEtapa] = useState<"nivel" | "mapa">("nivel");
  // posição e contadores sobrevivem à troca de nível
  const [estado] = useState(criarEstado);
  const [pontos, setPontos] = useState(0);
  const [sequencia, setSequencia] = useState(0);

  function aoResultado(resultado: ResultadoEncontro) {
    if (resultado.tipo === "registrou") {
      const novaSequencia = resultado.dePrimeira ? sequencia + 1 : 0;
      setPontos((atual) => atual + resultado.pontos);
      setSequencia(novaSequencia);
      somarRodada(resultado.pontos, novaSequencia);
    } else if (resultado.tipo === "voou") {
      setSequencia(0);
    }
  }

  return (
    <GameShell titulo="Passeio" pontos={etapa === "mapa" ? pontos : undefined}>
      {etapa === "nivel" ? (
        <LevelIntro
          icone={<IconPasseio className="size-20" />}
          pergunta="Vamos passear!"
          texto="Ande pelas trilhas e visite os pontos de observação. Toque no mapa para ir até lá."
          dificuldade={progresso.dificuldade}
          onMudarDificuldade={definirDificuldade}
          onComecar={() => setEtapa("mapa")}
          rotuloComecar={pontos > 0 ? "Continuar" : "Começar"}
        />
      ) : (
        <MapaPasseio
          estado={estado}
          site={site}
          dificuldade={progresso.dificuldade}
          sequencia={sequencia}
          onResultado={aoResultado}
          onTrocarNivel={() => setEtapa("nivel")}
        />
      )}
    </GameShell>
  );
}
