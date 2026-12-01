import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { sfx } from "../../lib/sfx";

const CORES = ["#2c611c", "#3a7d26", "#4e9e33", "#6cbf4a", "#24603f"];
const QTD = 22;

type FolhaCortina = { y: number; tam: number; cor: string; atraso: number; giro: number };

function gerar(): FolhaCortina[] {
  return Array.from({ length: QTD }, (_, i) => ({
    y: (i / QTD) * 110 - 5 + Math.random() * 6,
    tam: 90 + Math.random() * 110,
    cor: CORES[i % CORES.length],
    atraso: Math.random() * 0.18,
    giro: 160 + Math.random() * 300,
  }));
}

/** Transição entre telas: uma ventania de folhas atravessa a tela. */
export function CortinaFolhas() {
  const [folhas] = useState(gerar);
  useEffect(() => sfx("folhas"), []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {folhas.map((f, i) => (
        <motion.svg
          key={i}
          viewBox="-50 -50 100 100"
          className="absolute -left-[30vw]"
          style={{ top: `${f.y}%`, width: f.tam, height: f.tam, marginTop: -f.tam / 2 }}
          initial={{ x: 0, rotate: 0 }}
          animate={{ x: "160vw", rotate: f.giro }}
          transition={{ duration: 0.85, delay: f.atraso, ease: [0.45, 0, 0.55, 1] }}
        >
          <path d="M0 -46 Q 40 0 0 46 Q -40 0 0 -46 Z" fill={f.cor} stroke="#1b3324" strokeWidth="4" />
          <path d="M0 -40 L0 40" stroke="#1b3324" strokeWidth="3" opacity="0.6" />
        </motion.svg>
      ))}
    </div>
  );
}
