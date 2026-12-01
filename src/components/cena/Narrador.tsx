import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { narrador } from "../../data/marca";
import { assinarFala, dispensarFala, getFala, nivelNarracao } from "../../lib/trilhaSonora";

/** Tempo de leitura do balão: base + por caractere. */
function duracaoFala(texto: string): number {
  return 2600 + texto.length * 55;
}

/**
 * Balão do narrador (Peter/Araçarinho quando a arte chegar). Mostra o texto de
 * cada `narrar()`, com ou sem áudio; a boca mexe só quando há som de verdade.
 */
export function Narrador() {
  const fala = useSyncExternalStore(assinarFala, getFala, getFala);

  useEffect(() => {
    if (!fala) return;
    const timer = window.setTimeout(dispensarFala, duracaoFala(fala.texto));
    return () => window.clearTimeout(timer);
  }, [fala]);

  return (
    <div className="pointer-events-none fixed bottom-[calc(env(safe-area-inset-bottom)+9.5rem)] left-[max(0.75rem,env(safe-area-inset-left))] z-50 max-w-[min(24rem,calc(100vw-1.5rem))]">
      <AnimatePresence>
        {fala && (
          <motion.button
            key={fala.chave}
            type="button"
            onClick={dispensarFala}
            aria-label={`${narrador.nome} diz: ${fala.texto} Toque para fechar.`}
            initial={{ opacity: 0, x: -40, scale: 0.85 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -30, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            className="pointer-events-auto flex items-end gap-2 text-left"
          >
            <Rosto />
            <span className="relative mb-6 rounded-[1.4rem] border-4 border-mata-950 bg-creme-50 px-4 py-3 text-corpo leading-snug text-tinta shadow-cartao">
              <span className="block font-titulo text-sm font-semibold text-folha-700">{narrador.nome}</span>
              <Digitando texto={fala.texto} />
              <span
                aria-hidden
                className="absolute bottom-3 -left-3 size-5 rotate-45 border-b-4 border-l-4 border-mata-950 bg-creme-50"
              />
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Texto aparecendo letra a letra (como fala de jogo). O espaço final já fica reservado. */
function Digitando({ texto }: { texto: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setN((atual) => Math.min(atual + 1, texto.length)), 28);
    return () => window.clearInterval(id);
  }, [texto]);
  return (
    <span className="block">
      {texto.slice(0, n)}
      <span className="opacity-0">{texto.slice(n)}</span>
    </span>
  );
}

/** Rosto do narrador: imagem do cliente ou um guia de chapéu desenhado em SVG. */
function Rosto() {
  const bocaRef = useRef<SVGEllipseElement>(null);
  const anelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    function quadro() {
      const nivel = nivelNarracao();
      bocaRef.current?.setAttribute("ry", String(1.5 + nivel * 7));
      if (anelRef.current) anelRef.current.style.transform = `scale(${1 + nivel * 0.18})`;
      raf = requestAnimationFrame(quadro);
    }
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <span
      ref={anelRef}
      className="relative block size-20 shrink-0 rounded-full border-4 border-mata-950 bg-folha-400 shadow-cartao"
    >
      {narrador.imagem ? (
        <img src={narrador.imagem} alt="" className="size-full rounded-full object-cover" />
      ) : (
        <svg viewBox="0 0 80 80" className="size-full" aria-hidden>
          <circle cx="40" cy="48" r="22" fill="#e8b48a" stroke="#1b3324" strokeWidth="3" />
          <ellipse cx="40" cy="28" rx="32" ry="7" fill="#d9b44a" stroke="#1b3324" strokeWidth="3" />
          <path d="M24 28 C 24 10, 56 10, 56 28 Z" fill="#d9b44a" stroke="#1b3324" strokeWidth="3" />
          <rect x="24" y="22" width="32" height="5" fill="#c8643b" />
          <circle cx="33" cy="46" r="3" fill="#1b3324" />
          <circle cx="47" cy="46" r="3" fill="#1b3324" />
          <circle cx="29" cy="54" r="3.5" fill="#ff9a8a" opacity="0.6" />
          <circle cx="51" cy="54" r="3.5" fill="#ff9a8a" opacity="0.6" />
          <ellipse ref={bocaRef} cx="40" cy="58" rx="5" ry="1.5" fill="#7a2e22" stroke="#1b3324" strokeWidth="2" />
        </svg>
      )}
    </span>
  );
}
