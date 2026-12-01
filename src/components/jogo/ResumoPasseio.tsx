import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { fotoDe, getAve, PLACEHOLDER_AVE } from "../../data/aves";
import type { Partida, Site } from "../../data/types";
import { getConquista } from "../../game/conquistas";
import { Arte } from "../ui/Arte";
import { Button } from "../ui/Button";
import { IconLocal, IconRanking, IconRepetir, IconSilhueta } from "../ui/icons";

type ResumoPasseioProps = {
  partida: Partida;
  site: Site;
  onVerRanking: () => void;
  onPassearDeNovo: () => void;
};

const EASE = [0.22, 1, 0.36, 1] as const;

function mensagem(aves: number): string {
  if (aves === 0) return "Que passeio gostoso!";
  if (aves === 1) return "Você encontrou uma ave!";
  return `Você encontrou ${aves} aves!`;
}

/** Fim do passeio: aves identificadas, pontos visitados, pontos e conquistas. */
export function ResumoPasseio({ partida, site, onVerRanking, onPassearDeNovo }: ResumoPasseioProps) {
  const botaoRef = useRef<HTMLButtonElement>(null);
  const { avesIdentificadas, pontosVisitados, pontos } = partida;
  const conquistas = partida.conquistas.flatMap((id) => getConquista(id) ?? []);

  useEffect(() => {
    botaoRef.current?.focus();
  }, []);

  return (
    <section aria-labelledby="titulo-resumo-passeio" className="flex min-h-0 flex-1 flex-col items-center gap-4">
      <div className="flex flex-col items-center text-center">
        <motion.span
          initial={{ y: -40, rotate: -12, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 12 }}
        >
          <Arte nome="medalha" className="size-24" />
        </motion.span>
        <h2 id="titulo-resumo-passeio" className="titulo-jogo text-titulo">
          {mensagem(avesIdentificadas.length)}
        </h2>
        <p className="mt-3 flex flex-wrap justify-center gap-2 font-titulo text-corpo font-semibold">
          <span className="selo rounded-full bg-canario px-3 py-1 text-mata-950">★ {pontos} pontos</span>
          <span className="selo inline-flex items-center gap-1 rounded-full bg-creme-50 px-3 py-1 text-mata-900">
            <IconLocal className="size-5" /> {pontosVisitados.length} de {site.pontos.length} pontos visitados
          </span>
        </p>
      </div>

      <div className="flex min-h-0 w-full flex-1 flex-col gap-4 overflow-y-auto [touch-action:pan-y]">
        {avesIdentificadas.length > 0 ? (
          <ul aria-label="Aves identificadas" className="grid auto-rows-min grid-cols-2 gap-2 sm:grid-cols-3">
            {avesIdentificadas.map((id, i) => {
              const ave = getAve(id);
              return (
                <motion.li
                  key={id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.15 + i * 0.07, ease: EASE }}
                  className="painel flex items-center gap-2 rounded-botao p-2"
                >
                  <img
                    src={fotoDe(ave)}
                    alt=""
                    loading="lazy"
                    onError={(evento) => {
                      // imagem quebrada: troca pelo desenho neutro (uma vez só)
                      if (!evento.currentTarget.src.endsWith(PLACEHOLDER_AVE)) evento.currentTarget.src = PLACEHOLDER_AVE;
                    }}
                    className="size-12 shrink-0 rounded-xl border-2 border-tinta bg-creme-100 object-cover"
                  />
                  <span className="font-titulo text-botao leading-tight font-semibold text-mata-900">
                    {ave.nomePopular}
                  </span>
                </motion.li>
              );
            })}
          </ul>
        ) : (
          <p className="painel flex items-center justify-center gap-2 rounded-cartao p-4 text-center text-corpo text-tinta-suave">
            <IconSilhueta className="size-8 shrink-0" />
            Nenhuma ave desta vez. No próximo passeio, use o binóculo!
          </p>
        )}

        {conquistas.length > 0 && (
          <div>
            <h3 className="titulo-jogo mb-2 text-botao [-webkit-text-stroke-width:4px]">Conquistas</h3>
            <ul className="flex flex-col gap-2">
              {conquistas.map((c, i) => (
                <motion.li
                  key={c.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.4 + i * 0.1, ease: EASE }}
                  className="painel flex items-center gap-3 rounded-botao bg-[#fff8d6] p-2 pr-4"
                >
                  <Arte nome="medalha" className="size-12 shrink-0" />
                  <span>
                    <span className="block font-titulo text-botao font-semibold text-mata-900">{c.nome}</span>
                    <span className="block text-corpo text-tinta-suave">{c.descricao}</span>
                  </span>
                </motion.li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="flex w-full flex-col gap-3 pb-2 sm:flex-row sm:justify-center">
        <Button ref={botaoRef} onClick={onVerRanking}>
          <IconRanking className="size-7" /> Ver ranking
        </Button>
        <Button variante="secundario" onClick={onPassearDeNovo}>
          <IconRepetir className="size-7" /> Passear de novo
        </Button>
      </div>
    </section>
  );
}
