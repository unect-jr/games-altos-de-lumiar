import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { DPad } from "../components/jogo/DPad";
import { EncounterSheet, type ResultadoEncontro } from "../components/jogo/EncounterSheet";
import { LevelIntro } from "../components/jogo/LevelIntro";
import { ResumoPasseio } from "../components/jogo/ResumoPasseio";
import { Button } from "../components/ui/Button";
import { IconAlbum, IconBinoculo, IconEncerrar, IconPasseio } from "../components/ui/icons";
import { Toast } from "../components/ui/Toast";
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
import { codigoEm, podeAndar } from "../game/map";
import { lerPaleta } from "../game/paleta";
import { atualizarMascote, criarAnimMascote, criarQuadro, definirPose, poseDoPonto, quadroMascote } from "../game/mascote";
import { desenharBalao, desenharMascote } from "../game/sprites";
import { estruturaDoPonto, renderizarMapa } from "../game/tiles";
import { GameShell } from "../layouts/GameShell";
import { narrar } from "../lib/trilhaSonora";
import { CONFIG_DIFICULDADE } from "../quiz/montarRodada";
import { useSessao } from "../store/sessao";

/** Tile base (px CSS) e quantos tiles cabem, no mínimo, no lado menor da tela. */
const TILE_BASE = 32;
const TILES_VISIVEIS = 10;
/** Duração da vinheta do binóculo antes de abrir a identificação. */
const BINOCULO_MS = 650;
const EASE = [0.22, 1, 0.36, 1] as const;

/** Ponte entre o React e o loop do Canvas (lido a cada quadro). */
type Cena = {
  /** Balão "!" sobre o mascote. */
  balao: boolean;
  /** Mascote com o binóculo nos olhos. */
  binoculo: boolean;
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
  const cenaRef = useRef<Cena>({ balao: false, binoculo: false });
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
    /** Destino do toque (marquinha no chão até chegar). */
    let alvo: Ponto | null = null;
    /** Dígito do ponto onde o mascote está parado ("" = nenhum). */
    let codigoParado = "";
    /** Tempo (ms) desde que o balão "!" apareceu. */
    let tempoBalao = 0;
    const pos: Ponto = { x: 0, y: 0 };
    const cam: Ponto = { x: 0, y: 0 };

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
      const ave = sortearEncontro(ponto, controle);
      if (!ave) return;
      estado.pausado = true;
      soltarTudo(estado);
      alvo = null;
      cena.balao = true;
      tempoBalao = 0;
      setAvistamento(ave);
      narrar("aveAvistada");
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

      // Mascote: pés no fundo do tile, mais alto quando sobe na plataforma.
      quadroMascote(anim, estado.passos + (estado.progresso < 1 ? estado.progresso : 0), quadroAnim);
      const baseX = Math.round(pos.x * t - cam.x + t / 2);
      const baseY = Math.round(pos.y * t - cam.y + t * (0.94 - quadroAnim.elevacao));
      desenharMascote(ctx, paleta, t, baseX, baseY, estado.direcao, quadroAnim);

      // Balão "!": surge com um "pop" e fica pulando de leve.
      if (cena.balao) {
        const s = Math.min(tempoBalao / 220, 1);
        const pop = s * (1.25 - 0.25 * s);
        const pulo = Math.sin(tempoBalao / 180) * t * 0.05;
        desenharBalao(ctx, paleta, baseX, baseY - t * 1.02 + pulo, t, pop);
      }
    }

    function quadro(agora: number) {
      const dt = Math.min(agora - ultimo, 50);
      ultimo = agora;
      atualizar(estado, dt);
      if (alvo && estado.progresso >= 1 && estado.rota.length === 0) alvo = null;
      conferirPonto();
      tempoBalao = cena.balao ? tempoBalao + dt : 0;
      if (anim.binoculo !== cena.binoculo) definirPose(anim, anim.pose, cena.binoculo);
      // O mascote respira e pisca parado, então redesenha todo quadro.
      atualizarMascote(anim, dt, estado.progresso < 1);
      desenhar();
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
      const x = Math.floor(((e.clientX - rect.left) * escala + cam.x) / t);
      const y = Math.floor(((e.clientY - rect.top) * escala + cam.y) / t);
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
    setObservando(true);
  }

  /** Fim do avistamento: o mascote abaixa o binóculo e pode andar de novo. */
  function liberar() {
    cenaRef.current.balao = false;
    cenaRef.current.binoculo = false;
    setAvistamento(null);
    retomar(estado);
  }

  function fecharEncontro(resultado: ResultadoEncontro) {
    setEncontro(null);
    liberar();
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
        {pontoAtual && !encontro && !observando && (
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
            className="absolute inset-x-3 bottom-3 mx-auto flex max-w-md flex-col gap-2 rounded-cartao bg-creme-100/95 p-3 shadow-cartao"
          >
            <p className="text-center font-titulo text-botao font-semibold text-mata-900">Uma ave apareceu!</p>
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
      ) : (
        <>
          <div className="absolute inset-x-3 top-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTrocarNivel}
              aria-label={`Nível ${CONFIG_DIFICULDADE[dificuldade].rotulo}. Trocar nível`}
              className="inline-flex min-h-toque items-center rounded-full bg-creme-50 px-4 font-titulo text-botao font-semibold text-mata-900 shadow-botao active:shadow-botao-pressionado"
            >
              {CONFIG_DIFICULDADE[dificuldade].rotulo}
            </button>
            <span
              aria-label={`Álbum: ${descobertas} de ${avesSite.length} aves`}
              className="inline-flex min-h-toque items-center gap-2 rounded-full bg-mata-900/85 px-4 font-titulo text-botao font-semibold text-creme-50"
            >
              <IconAlbum className="size-6" /> {descobertas}/{avesSite.length}
            </span>
            <button
              type="button"
              onClick={onEncerrar}
              className="ml-auto inline-flex min-h-toque items-center gap-2 rounded-full bg-creme-50 px-4 font-titulo text-botao font-semibold text-mata-900 shadow-botao active:shadow-botao-pressionado"
            >
              <IconEncerrar className="size-6" /> Encerrar
            </button>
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
          icone={<IconPasseio className="size-20" />}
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
