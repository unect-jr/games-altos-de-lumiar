import { useEffect, useRef } from "react";

type ParticulasProps = {
  /** Pontinhos de luz flutuando (pólen ao sol). */
  polen?: number;
  /** Folhas caindo devagar. */
  folhas?: number;
  /** Mude o número para soltar uma rajada de folhas de baixo para cima. */
  rajada?: number;
  className?: string;
};

type Folha = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  tam: number;
  cor: string;
  fase: number;
  /** Folha de rajada: some ao sair da tela (não renasce). */
  rajada: boolean;
};

type Grao = { x: number; y: number; r: number; fase: number; vel: number };

const CORES_FOLHA = ["#4e9e33", "#6cbf4a", "#3a7d26", "#9ad46b", "#d9b44a"];

function sortear<T>(lista: readonly T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}

function novaFolha(w: number, h: number, noTopo: boolean): Folha {
  return {
    x: Math.random() * w,
    y: noTopo ? -20 - Math.random() * h * 0.3 : Math.random() * h,
    vx: 10 + Math.random() * 25,
    vy: 22 + Math.random() * 30,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 2.4,
    tam: 9 + Math.random() * 9,
    cor: sortear(CORES_FOLHA),
    fase: Math.random() * Math.PI * 2,
    rajada: false,
  };
}

function desenharFolha(ctx: CanvasRenderingContext2D, f: Folha) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.rot);
  // "virar" a folha no ar: achata no eixo x
  ctx.scale(Math.cos(f.fase), 1);
  ctx.beginPath();
  ctx.moveTo(0, -f.tam);
  ctx.quadraticCurveTo(f.tam * 0.7, 0, 0, f.tam);
  ctx.quadraticCurveTo(-f.tam * 0.7, 0, 0, -f.tam);
  ctx.fillStyle = f.cor;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "rgb(27 51 36 / 0.7)";
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -f.tam * 0.8);
  ctx.lineTo(0, f.tam * 0.8);
  ctx.stroke();
  ctx.restore();
}

/** Camada de partículas em Canvas, por cima da cena. Some com "reduzir movimento". */
export function Particulas({ polen = 26, folhas = 6, rajada = 0, className = "" }: ParticulasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rajadaRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let ultimo = performance.now();
    let tempo = 0;
    let lista: Folha[] = [];
    let graos: Grao[] = [];

    function redimensionar() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (lista.length === 0) lista = Array.from({ length: folhas }, () => novaFolha(w, h, false));
      if (graos.length === 0) {
        graos = Array.from({ length: polen }, () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1 + Math.random() * 2.2,
          fase: Math.random() * Math.PI * 2,
          vel: 6 + Math.random() * 10,
        }));
      }
    }

    rajadaRef.current = () => {
      for (let i = 0; i < 26; i++) {
        lista.push({
          ...novaFolha(w, h, false),
          x: w * (0.15 + Math.random() * 0.7),
          y: h + 10,
          vx: (Math.random() - 0.5) * 260,
          vy: -(380 + Math.random() * 320),
          vrot: (Math.random() - 0.5) * 8,
          rajada: true,
        });
      }
    };

    function quadro(agora: number) {
      if (!ctx) return;
      const dt = Math.max(0, Math.min((agora - ultimo) / 1000, 0.05));
      ultimo = agora;
      tempo += dt;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // pólen: sobe devagar, pisca suave
      for (const g of graos) {
        g.y -= g.vel * dt;
        g.x += Math.sin(tempo * 0.6 + g.fase) * 8 * dt;
        if (g.y < -5) {
          g.y = h + 5;
          g.x = Math.random() * w;
        }
        const a = 0.35 + 0.45 * Math.sin(tempo * 1.4 + g.fase) ** 2;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(255 250 220 / ${a * 0.25})`;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgb(255 252 232 / ${a})`;
        ctx.fill();
      }

      // folhas: caem balançando; as da rajada sobem e caem com gravidade
      for (const f of lista) {
        if (f.rajada) {
          f.vy += 520 * dt;
          f.vx *= 1 - 0.8 * dt;
        } else {
          f.vx = 18 + Math.sin(tempo * 0.9 + f.fase) * 30;
        }
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.rot += f.vrot * dt;
        f.fase += dt * 2.2;
        desenharFolha(ctx, f);
      }
      lista = lista.filter((f) => {
        const fora = f.y > h + 30 || f.x > w + 40 || f.x < -40;
        if (!fora) return true;
        if (f.rajada && f.vy < 0) return true;
        return false;
      });
      while (lista.filter((f) => !f.rajada).length < folhas) lista.push(novaFolha(w, h, true));

      raf = requestAnimationFrame(quadro);
    }

    const observador = new ResizeObserver(redimensionar);
    observador.observe(canvas);
    redimensionar();
    raf = requestAnimationFrame(quadro);

    function aoMudarVisibilidade() {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        ultimo = performance.now();
        raf = requestAnimationFrame(quadro);
      }
    }
    document.addEventListener("visibilitychange", aoMudarVisibilidade);

    return () => {
      cancelAnimationFrame(raf);
      observador.disconnect();
      document.removeEventListener("visibilitychange", aoMudarVisibilidade);
      rajadaRef.current = null;
    };
  }, [polen, folhas]);

  useEffect(() => {
    if (rajada > 0) rajadaRef.current?.();
  }, [rajada]);

  return <canvas ref={canvasRef} aria-hidden className={`pointer-events-none absolute inset-0 size-full ${className}`} />;
}
