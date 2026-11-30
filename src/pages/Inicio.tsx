import { motion } from "motion/react";
import { Navigate } from "react-router";
import { FotoFundo } from "../components/ui/FotoFundo";
import { useSessao } from "../store/sessao";

const FOTO_LODGE = "/lodge/lodge-1.webp";
const EASE = [0.22, 1, 0.36, 1] as const;

/** Tela inicial: "Toque para começar" (libera o áudio) e segue para a escolha do site. */
export function Inicio() {
  const { iniciado, iniciar } = useSessao();
  // ao tocar, `iniciado` vira true e o próprio redirecionamento leva a /sites
  if (iniciado) return <Navigate to="/sites" replace />;
  return <TelaToque onComecar={iniciar} />;
}

function TelaToque({ onComecar }: { onComecar: () => void }) {
  return (
    <button
      type="button"
      onClick={onComecar}
      aria-label="Toque para começar"
      className="relative flex h-dvh w-full flex-col items-center justify-end overflow-hidden bg-mata-900 text-creme-50 [touch-action:none]"
    >
      <FotoFundo src={FOTO_LODGE} alt="" prioridade />
      <div className="absolute inset-0 bg-linear-to-t from-mata-950 via-mata-900/60 to-mata-900/10" />

      <div className="pb-safe px-safe relative flex flex-col items-center gap-3 pb-16 text-center">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="font-titulo text-subtitulo font-medium text-canario"
        >
          Altos de Lumiar
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: EASE }}
          className="text-display font-bold drop-shadow-md"
        >
          Jogos das Aves
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.16 }}
          className="max-w-sm text-corpo text-creme-100"
        >
          Descubra as aves que vivem aqui com a gente!
        </motion.p>
        <motion.span
          aria-hidden
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: [1, 1.05, 1] }}
          transition={{
            opacity: { duration: 0.3, delay: 0.3 },
            scale: { duration: 1.6, delay: 0.6, repeat: Infinity, ease: "easeInOut" },
          }}
          className="mt-6 inline-flex min-h-toque items-center rounded-full bg-folha-500 px-10 py-4 font-titulo text-botao font-semibold shadow-botao"
        >
          Toque para começar
        </motion.span>
      </div>
    </button>
  );
}
