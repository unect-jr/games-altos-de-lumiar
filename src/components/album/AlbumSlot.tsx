import { useState } from "react";
import { motion } from "motion/react";
import { fotoDe, PLACEHOLDER_AVE } from "../../data/aves";
import { ESTRELAS_RARIDADE, ROTULO_RARIDADE } from "../../data/rotulos";
import type { Ave, Raridade } from "../../data/types";
import { IconEstrela, IconNova, IconSilhueta } from "../ui/icons";

type AlbumSlotProps = {
  ave: Ave;
  descoberta: boolean;
  /** Descoberta desde a última visita: entra "virando" e ganha o selo. */
  nova: boolean;
  indice: number;
  onAbrir: (ave: Ave) => void;
};

const EASE = [0.22, 1, 0.36, 1] as const;

/** Estrelas + rótulo da raridade (não depende só da cor). */
function SeloRaridade({ raridade, apagado }: { raridade: Raridade; apagado: boolean }) {
  return (
    <p
      className={`mt-1 flex items-center justify-center gap-1 font-titulo text-corpo font-semibold ${
        apagado ? "text-tinta-suave" : "text-mata-900"
      }`}
    >
      <span className={`flex ${apagado ? "text-tinta-suave/60" : "text-canario [filter:drop-shadow(0_1.5px_0_var(--color-tinta))]"}`} aria-hidden>
        {[1, 2, 3].map((n) => (
          <IconEstrela key={n} cheia={n <= ESTRELAS_RARIDADE[raridade]} className="size-4" />
        ))}
      </span>
      {ROTULO_RARIDADE[raridade]}
    </p>
  );
}

/** Uma casa do Álbum: silhueta com "?" ou foto e nome da ave descoberta. */
export function AlbumSlot({ ave, descoberta, nova, indice, onAbrir }: AlbumSlotProps) {
  const [imagemFalhou, setImagemFalhou] = useState(false);
  const entrada = { duration: 0.35, delay: 0.04 * indice, ease: EASE };

  if (!descoberta) {
    const src = imagemFalhou ? null : (ave.midia.silhueta ?? ave.midia.foto);
    return (
      <motion.div
        role="img"
        aria-label={`Ave ${ROTULO_RARIDADE[ave.raridade].toLowerCase()} ainda não identificada`}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={entrada}
        className="flex h-full flex-col rounded-cartao border-3 border-dashed border-tinta/40 bg-creme-100/80 p-2"
      >
        <div aria-hidden className="relative flex aspect-square items-center justify-center rounded-botao border-2 border-tinta/30 bg-neblina/40">
          {src ? (
            <img
              src={src}
              alt=""
              loading="lazy"
              draggable={false}
              onError={() => setImagemFalhou(true)}
              className="size-4/5 object-contain opacity-40 brightness-0"
            />
          ) : (
            <IconSilhueta className="size-4/5 text-mata-950/40" />
          )}
          <span className="titulo-jogo absolute text-display">?</span>
        </div>
        <p aria-hidden className="mt-2 text-center font-titulo text-botao font-semibold text-tinta-suave">
          ???
        </p>
        <SeloRaridade raridade={ave.raridade} apagado />
      </motion.div>
    );
  }

  return (
    <motion.button
      type="button"
      onClick={() => onAbrir(ave)}
      aria-label={nova ? `${ave.nomePopular}, ${ROTULO_RARIDADE[ave.raridade].toLowerCase()}, nova! Ver cartão` : `${ave.nomePopular}, ${ROTULO_RARIDADE[ave.raridade].toLowerCase()}: ver cartão`}
      initial={nova ? { opacity: 0, rotateY: 180 } : { opacity: 0, y: 16 }}
      animate={nova ? { opacity: 1, rotateY: 0 } : { opacity: 1, y: 0 }}
      transition={nova ? { duration: 0.45, delay: 0.3 + 0.12 * indice, ease: EASE } : entrada}
      whileTap={{ scale: 0.96 }}
      className="painel botao-cartoon relative flex h-full w-full flex-col rounded-cartao p-2 text-left"
    >
      <div className="palco flex aspect-square items-center justify-center overflow-hidden rounded-botao shadow-none">
        <img
          src={imagemFalhou ? PLACEHOLDER_AVE : fotoDe(ave)}
          alt=""
          loading="lazy"
          draggable={false}
          onError={() => setImagemFalhou(true)}
          className="size-full object-contain"
        />
      </div>
      <p className="mt-2 text-center font-titulo text-botao leading-tight font-semibold text-mata-900">
        {ave.nomePopular}
      </p>
      <SeloRaridade raridade={ave.raridade} apagado={false} />
      {nova && (
        <span
          aria-hidden
          className="selo absolute -top-2 -right-2 inline-flex rotate-6 items-center gap-1 rounded-full bg-canario px-3 py-1 font-titulo text-corpo font-semibold text-mata-950"
        >
          <IconNova className="size-5" />
          Nova!
        </span>
      )}
    </motion.button>
  );
}
