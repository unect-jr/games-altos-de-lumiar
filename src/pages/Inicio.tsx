import { motion } from "motion/react";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { AveCartoon } from "../components/cena/AveCartoon";
import { Paisagem } from "../components/cena/Paisagem";
import { Particulas } from "../components/cena/Particulas";
import { Placa } from "../components/cena/Placa";
import { Arte } from "../components/ui/Arte";
import { getAudioContext } from "../lib/audio";
import { sfx } from "../lib/sfx";
import { useSessao } from "../store/sessao";

const EASE = [0.22, 1, 0.36, 1] as const;
/** Duração da saída (ave decola, câmera entra no vale) antes de ir para /sites. */
const SAIDA_MS = 1150;

/** Abertura: cena do vale, placa do título, passarinho que pousa e "Toque para começar". */
export function Inicio() {
  const { iniciado, iniciar } = useSessao();
  const navigate = useNavigate();
  const [saindo, setSaindo] = useState(false);
  const [pousou, setPousou] = useState(false);
  const [rajada, setRajada] = useState(0);

  if (iniciado && !saindo) return <Navigate to="/sites" replace />;

  function comecar() {
    if (saindo) return;
    setSaindo(true);
    setRajada((n) => n + 1);
    iniciar(); // libera o áudio: precisa ser dentro do gesto
    void getAudioContext()
      ?.resume()
      .then(() => {
        sfx("whoosh");
        sfx("asas");
      })
      .catch(() => undefined);
    window.setTimeout(() => navigate("/sites", { replace: true }), SAIDA_MS);
  }

  return (
    <button
      type="button"
      onClick={comecar}
      aria-label="Toque para começar"
      className="relative flex h-dvh w-full flex-col items-center overflow-hidden bg-mata-950 [touch-action:none]"
    >
      <Paisagem entrada saindo={saindo} />
      <Particulas polen={34} folhas={7} rajada={rajada} />

      {/* Placa do título caindo do alto e balançando */}
      <motion.div
        className="relative z-10 mt-[max(1.5rem,6vh)] w-[min(92vw,44rem)]"
        initial={{ y: "-140%" }}
        animate={saindo ? { y: "-160%", opacity: 0 } : { y: 0 }}
        transition={saindo ? { duration: 0.7, ease: [0.55, 0, 0.8, 0.2] } : { type: "spring", stiffness: 120, damping: 11, delay: 1.1 }}
      >
        <Placa pendurada>
          <p className="font-titulo text-[clamp(1.1rem,2.6vw,1.6rem)] font-semibold text-canario">Altos de Lumiar</p>
          <h1 className="titulo-jogo text-[clamp(2.6rem,8vw,5.2rem)] leading-[0.95]">Jogos das Aves</h1>
          <p className="mt-1 font-titulo text-[clamp(1rem,2.2vw,1.4rem)] font-medium text-creme-100">
            Um passeio pelas trilhas do lodge
          </p>

          {/* Passarinho: chega voando e pousa em cima da placa */}
          <motion.div
            className="absolute -top-[4.2rem] right-[8%] w-[clamp(4.5rem,10vw,7rem)]"
            initial={{ opacity: 0, x: "-80vw", y: "-30vh", rotate: -10 }}
            animate={
              saindo
                ? { x: "50vw", y: "-80vh", scale: 2, rotate: -20, opacity: 1 }
                : { opacity: 1, x: ["-80vw", "-38vw", "-12vw", "0vw"], y: ["-30vh", "8vh", "-10vh", "0vh"], rotate: [-10, 8, -6, 0] }
            }
            transition={
              saindo
                ? { duration: 0.9, ease: [0.55, 0, 0.8, 0.2] }
                : { duration: 2.4, delay: 2, ease: "easeInOut", times: [0, 0.4, 0.75, 1] }
            }
            onAnimationComplete={() => {
              if (!saindo) setPousou(true);
            }}
          >
            <AveCartoon voando={!pousou || saindo} />
          </motion.div>
        </Placa>
      </motion.div>

      {/* Mascote chega andando e acena */}
      <motion.div
        aria-hidden
        className="absolute bottom-[max(1.5rem,5vh)] left-[max(1rem,6vw)] z-10 w-[clamp(5.5rem,14vw,9rem)]"
        initial={{ x: "-60vw", opacity: 0 }}
        animate={saindo ? { x: "-60vw", opacity: 0 } : { x: 0, opacity: 1, y: [0, -8, 0, -8, 0] }}
        transition={saindo ? { duration: 0.6, ease: [0.55, 0, 0.8, 0.2] } : { duration: 1.4, delay: 3, ease: EASE }}
      >
        <Arte nome="mascote" className="anim-flutuar w-full" />
      </motion.div>

      {/* Chamada para tocar */}
      <motion.span
        aria-hidden
        className="madeira pb-safe absolute bottom-[max(2.5rem,8vh)] z-10 inline-flex min-h-toque items-center rounded-full px-10 py-4 font-titulo text-[clamp(1.3rem,3vw,1.8rem)] font-semibold"
        initial={{ opacity: 0, y: 30 }}
        animate={saindo ? { opacity: 0, y: 40 } : { opacity: 1, y: 0, scale: [1, 1.06, 1] }}
        transition={
          saindo
            ? { duration: 0.3 }
            : {
                opacity: { duration: 0.5, delay: 3.4 },
                y: { duration: 0.6, delay: 3.4, ease: EASE },
                scale: { duration: 1.6, delay: 4, repeat: Infinity, ease: "easeInOut" },
              }
        }
      >
        Toque para começar
      </motion.span>

      {/* Faixas de cinema que se abrem no começo */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[9vh] bg-black"
        initial={{ y: 0 }}
        animate={{ y: "-100%" }}
        transition={{ duration: 1.2, delay: 2.6, ease: EASE }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[9vh] bg-black"
        initial={{ y: 0 }}
        animate={{ y: "100%" }}
        transition={{ duration: 1.2, delay: 2.6, ease: EASE }}
      />
      {/* Abre do preto */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30 bg-black"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 1.4, ease: "easeOut" }}
      />
    </button>
  );
}
