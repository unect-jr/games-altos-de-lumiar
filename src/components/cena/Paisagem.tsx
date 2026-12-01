import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { useEffect, type ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;
/** Contorno "cartoon" das camadas da frente. */
const CONTORNO = "#1b3324";

type PaisagemProps = {
  /** Entrada cinematográfica (vale surgindo, árvores entrando pelos lados). */
  entrada?: boolean;
  /** Saída: a câmera avança para dentro do vale. */
  saindo?: boolean;
  /** Mostra as árvores da frente (molduras laterais). */
  arvores?: boolean;
  className?: string;
};

/**
 * Cenário ilustrado do lodge, desenhado em SVG (provisório até chegar a arte do cliente):
 * céu do amanhecer, serra, vale com rio, a sede e árvores emoldurando.
 * Camadas se mexem em profundidades diferentes (parallax) com o dedo/mouse.
 */
export function Paisagem({ entrada = false, saindo = false, arvores = true, className = "" }: PaisagemProps) {
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 40, damping: 18 });
  const sy = useSpring(py, { stiffness: 40, damping: 18 });

  useEffect(() => {
    function mover(e: PointerEvent) {
      px.set(e.clientX / window.innerWidth - 0.5);
      py.set(e.clientY / window.innerHeight - 0.5);
    }
    window.addEventListener("pointermove", mover);
    return () => window.removeEventListener("pointermove", mover);
  }, [px, py]);

  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden bg-[#f5dfae] ${className}`}
      initial={entrada ? { opacity: 0, scale: 1.25 } : false}
      animate={saindo ? { scale: 1.7, opacity: 0.2, filter: "blur(6px)" } : { opacity: 1, scale: 1, filter: "blur(0px)" }}
      transition={saindo ? { duration: 1.1, ease: [0.55, 0, 0.8, 0.2] } : { duration: 2.2, ease: EASE }}
    >
      <div className="absolute inset-0" style={{ animation: "ken-burns 28s ease-in-out infinite alternate" }}>
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="size-full">
          <defs>
            <linearGradient id="pz-ceu" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7cc3dd" />
              <stop offset="0.55" stopColor="#bfe2df" />
              <stop offset="1" stopColor="#f7e2b0" />
            </linearGradient>
            <radialGradient id="pz-sol" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fffbe6" />
              <stop offset="0.25" stopColor="#ffeaa0" stopOpacity="0.9" />
              <stop offset="1" stopColor="#ffd970" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="pz-nevoa" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.6" stopColor="#f4f6ef" stopOpacity="0.75" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="pz-rio" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8fd3d0" />
              <stop offset="1" stopColor="#2f8b96" />
            </linearGradient>
            <linearGradient id="pz-raio" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff6c8" stopOpacity="0.7" />
              <stop offset="1" stopColor="#fff6c8" stopOpacity="0" />
            </linearGradient>
          </defs>

          <rect width="1600" height="900" fill="url(#pz-ceu)" />

          {/* Sol e raios de luz */}
          <Camada x={sx} y={sy} k={4}>
            <circle cx="1220" cy="190" r="260" fill="url(#pz-sol)" />
            <g style={{ animation: "raios 7s ease-in-out infinite" }}>
              {[-38, -22, -8, 8, 24].map((ang) => (
                <polygon
                  key={ang}
                  points="1205,170 1235,170 1330,1000 1110,1000"
                  fill="url(#pz-raio)"
                  transform={`rotate(${ang} 1220 190)`}
                  opacity="0.5"
                />
              ))}
            </g>
          </Camada>

          {/* Nuvens passando */}
          {[
            { y: 120, s: 1, dur: 95, atraso: -20 },
            { y: 230, s: 0.7, dur: 130, atraso: -80 },
            { y: 70, s: 0.55, dur: 160, atraso: -130 },
          ].map((n, i) => (
            <g key={i} style={{ animation: `nuvem ${n.dur}s linear ${n.atraso}s infinite` }}>
              <g transform={`translate(0 ${n.y}) scale(${n.s})`} fill="#fffdf6" opacity="0.92">
                <ellipse cx="0" cy="40" rx="120" ry="34" />
                <circle cx="-40" cy="20" r="44" />
                <circle cx="30" cy="8" r="56" />
                <circle cx="85" cy="30" r="38" />
              </g>
            </g>
          ))}

          {/* Serra ao longe */}
          <Camada x={sx} y={sy} k={10}>
            <path
              d="M-60 520 L120 360 L230 430 L380 290 L520 410 L640 330 L800 450 L950 300 L1100 400 L1230 320 L1380 420 L1520 340 L1680 470 L1680 620 L-60 620 Z"
              fill="#9bb7c9"
            />
            <path
              d="M-60 560 L90 450 L260 520 L420 420 L600 520 L760 440 L930 540 L1090 450 L1260 530 L1420 450 L1680 560 L1680 660 L-60 660 Z"
              fill="#7ea6a7"
            />
            <rect x="-60" y="470" width="1740" height="160" fill="url(#pz-nevoa)" />
          </Camada>

          {/* Morros do vale */}
          <Camada x={sx} y={sy} k={18}>
            <path
              d="M-80 640 C 150 520, 330 560, 520 600 C 700 640, 820 540, 1020 520 C 1220 500, 1400 560, 1700 600 L1700 900 L-80 900 Z"
              fill="#5fa24a"
              stroke={CONTORNO}
              strokeWidth="5"
            />
            <path
              d="M-80 640 C 150 520, 330 560, 520 600 C 700 640, 820 540, 1020 520 C 1220 500, 1400 560, 1700 600"
              fill="none"
              stroke="#9ad46b"
              strokeWidth="10"
              strokeLinecap="round"
              opacity="0.7"
              transform="translate(0 14)"
            />
            {/* Mata no morro */}
            {[160, 230, 300, 1260, 1330, 1410, 1490].map((cx, i) => (
              <g key={cx} transform={`translate(${cx} ${i < 3 ? 585 - i * 6 : 560 + (i - 3) * 8})`}>
                <circle r="34" fill="#3f8a3a" stroke={CONTORNO} strokeWidth="4" />
                <circle cx="-10" cy="-10" r="12" fill="#6cbf4a" opacity="0.8" />
              </g>
            ))}
            {/* Sede do lodge */}
            <g transform="translate(1030 470)">
              <rect x="-70" y="0" width="140" height="62" rx="6" fill="#f6edd8" stroke={CONTORNO} strokeWidth="5" />
              <path d="M-92 4 L0 -52 L92 4 Z" fill="#c8643b" stroke={CONTORNO} strokeWidth="5" strokeLinejoin="round" />
              <rect x="-48" y="18" width="26" height="24" rx="3" fill="#7cc3dd" stroke={CONTORNO} strokeWidth="4" />
              <rect x="22" y="18" width="26" height="24" rx="3" fill="#7cc3dd" stroke={CONTORNO} strokeWidth="4" />
              <rect x="-12" y="22" width="24" height="40" rx="3" fill="#8a5a3b" stroke={CONTORNO} strokeWidth="4" />
            </g>
          </Camada>

          {/* Rio descendo o vale, com brilhos correndo */}
          <Camada x={sx} y={sy} k={26}>
            <path
              d="M820 612 C 760 660, 900 700, 820 760 C 740 820, 640 840, 620 930 L 940 930 C 940 860, 1060 820, 1000 760 C 940 700, 870 680, 880 612 Z"
              fill="url(#pz-rio)"
              stroke={CONTORNO}
              strokeWidth="5"
            />
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                d={`M${845 + i * 12} 625 C ${800 + i * 10} 670, ${900 + i * 14} 705, ${830 + i * 18} 765 C ${760 + i * 22} 820, ${700 + i * 30} 850, ${700 + i * 40} 930`}
                fill="none"
                stroke="#e9fbf7"
                strokeWidth={4 - i}
                strokeLinecap="round"
                strokeDasharray="14 46 6 60"
                style={{ animation: `brilho-rio ${3.2 + i * 0.7}s linear infinite` }}
                opacity="0.85"
              />
            ))}
          </Camada>

          {/* Campo da frente */}
          <Camada x={sx} y={sy} k={34}>
            <path
              d="M-80 760 C 200 700, 420 740, 600 790 C 760 830, 1000 760, 1200 740 C 1400 720, 1560 760, 1700 790 L1700 960 L-80 960 Z"
              fill="#8cc565"
              stroke={CONTORNO}
              strokeWidth="5"
            />
            {/* Flores e tufos */}
            {[
              [120, 830, "#a986d4"],
              [260, 860, "#f2c718"],
              [470, 845, "#6c8fd6"],
              [1150, 820, "#e07a2e"],
              [1320, 850, "#a986d4"],
              [1480, 830, "#f2c718"],
            ].map(([x, y, cor]) => (
              <g key={`${x}`} transform={`translate(${x} ${y})`}>
                <path d="M0 0 L0 -28" stroke="#2c611c" strokeWidth="5" strokeLinecap="round" />
                <circle cy="-34" r="11" fill={cor as string} stroke={CONTORNO} strokeWidth="3.5" />
                <circle cy="-34" r="4" fill="#fdf8ec" />
              </g>
            ))}
          </Camada>
        </svg>
      </div>

      {arvores && (
        <>
          <motion.div
            className="absolute bottom-[-4%] left-[-6%] h-[105%] w-[34%] min-w-56"
            initial={entrada ? { x: "-110%" } : false}
            animate={{ x: saindo ? "-120%" : 0 }}
            transition={{ duration: saindo ? 0.9 : 1.4, delay: entrada && !saindo ? 0.5 : 0, ease: EASE }}
          >
            <Arvore x={sx} y={sy} lado="esquerda" />
          </motion.div>
          <motion.div
            className="absolute right-[-6%] bottom-[-4%] h-[95%] w-[30%] min-w-52"
            initial={entrada ? { x: "110%" } : false}
            animate={{ x: saindo ? "120%" : 0 }}
            transition={{ duration: saindo ? 0.9 : 1.4, delay: entrada && !saindo ? 0.7 : 0, ease: EASE }}
          >
            <Arvore x={sx} y={sy} lado="direita" />
          </motion.div>
        </>
      )}

      {/* Vinheta: bordas mais escuras, olhar no centro */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgb(14_38_25/0.55)_100%)]" />
    </motion.div>
  );
}

/** Grupo SVG que se desloca com o parallax (k = profundidade em px). */
function Camada({ x, y, k, children }: { x: MotionValue<number>; y: MotionValue<number>; k: number; children: ReactNode }) {
  const tx = useTransform(x, (v) => -v * k);
  const ty = useTransform(y, (v) => -v * k * 0.4);
  return <motion.g style={{ x: tx, y: ty }}>{children}</motion.g>;
}

/** Árvore cartoon de moldura, balançando de leve ao vento. */
function Arvore({ x, y, lado }: { x: MotionValue<number>; y: MotionValue<number>; lado: "esquerda" | "direita" }) {
  const tx = useTransform(x, (v) => -v * 48);
  const ty = useTransform(y, (v) => -v * 12);
  const espelho = lado === "direita";
  return (
    <motion.svg
      viewBox="0 0 400 900"
      preserveAspectRatio={espelho ? "xMaxYMax meet" : "xMinYMax meet"}
      className="size-full overflow-visible"
      style={{ x: tx, y: ty, scaleX: espelho ? -1 : 1 }}
    >
      <g className="anim-balanco" style={{ animationDelay: espelho ? "-2.5s" : "0s" }}>
        {/* Tronco e galho */}
        <path
          d="M120 900 C 130 760, 110 620, 150 500 C 170 440, 200 400, 230 380 L 250 400 C 220 430, 200 480, 190 540 C 180 640, 200 780, 210 900 Z"
          fill="#8a5a3b"
          stroke={CONTORNO}
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <path d="M160 520 C 220 500, 300 470, 380 470" fill="none" stroke={CONTORNO} strokeWidth="22" strokeLinecap="round" />
        <path d="M160 520 C 220 500, 300 470, 380 470" fill="none" stroke="#8a5a3b" strokeWidth="12" strokeLinecap="round" />
        <path d="M150 700 C 155 650, 150 600, 165 560" fill="none" stroke="#64402a" strokeWidth="6" strokeLinecap="round" />
        {/* Copa */}
        {[
          [60, 300, 150],
          [200, 220, 160],
          [330, 330, 120],
          [130, 420, 120],
          [400, 440, 90],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#2c611c" stroke={CONTORNO} strokeWidth="7" />
        ))}
        {[
          [60, 300, 150],
          [200, 220, 160],
          [330, 330, 120],
          [130, 420, 120],
          [400, 440, 90],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx - r * 0.2} cy={cy - r * 0.25} r={r * 0.72} fill="#3a7d26" />
        ))}
        {[
          [20, 230, 46],
          [170, 150, 52],
          [300, 270, 38],
          [100, 370, 34],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#6cbf4a" opacity="0.85" />
        ))}
      </g>
    </motion.svg>
  );
}
