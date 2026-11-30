import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { CabecalhoFoto } from "../components/ui/CabecalhoFoto";
import { FotoFundo } from "../components/ui/FotoFundo";
import { IconAvancar, IconEmBreve } from "../components/ui/icons";
import { sites } from "../data/sites";
import type { Site } from "../data/types";
import { useSessao } from "../store/sessao";

const EASE = [0.22, 1, 0.36, 1] as const;

/** HU 01: escolha do site do lodge. Só os sites jogáveis abrem; os outros mostram "Em breve". */
export function Sites() {
  const { escolherSite } = useSessao();
  const navigate = useNavigate();

  function escolher(site: Site) {
    escolherSite(site.id);
    navigate("/perfil");
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <CabecalhoFoto sobretitulo="Altos de Lumiar" titulo="Escolha o site" />
      <main className="pb-safe px-safe relative mx-auto -mt-4 w-full max-w-conteudo flex-1">
        <ul className="grid gap-4 sm:grid-cols-3">
          {sites.map((site, indice) => (
            <motion.li
              key={site.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 * indice, ease: EASE }}
              className="flex"
            >
              <CartaoSite site={site} onEscolher={() => escolher(site)} />
            </motion.li>
          ))}
        </ul>
      </main>
    </div>
  );
}

function CartaoSite({ site, onEscolher }: { site: Site; onEscolher: () => void }) {
  const { jogavel } = site;
  return (
    <motion.button
      type="button"
      onClick={jogavel ? onEscolher : undefined}
      aria-disabled={!jogavel}
      aria-label={jogavel ? `Explorar o ${site.nome}` : `${site.nome}: em breve`}
      whileTap={jogavel ? { scale: 0.96 } : undefined}
      className={`relative flex min-h-44 w-full flex-col justify-end overflow-hidden rounded-cartao p-5 text-left text-creme-50 shadow-cartao ${
        jogavel ? "bg-mata-700 ring-4 ring-canario" : "cursor-default bg-mata-900/70"
      }`}
    >
      <FotoFundo src={site.foto} alt="" />
      <div className="absolute inset-0 bg-linear-to-t from-mata-950/90 via-mata-900/40 to-transparent" />
      <span className="relative font-titulo text-subtitulo font-semibold drop-shadow">{site.nome}</span>
      <span className="relative mt-3 inline-flex items-center gap-2 self-start">
        {jogavel ? (
          <span className="inline-flex min-h-12 items-center gap-1 rounded-full bg-canario px-4 font-titulo text-botao font-semibold text-mata-950">
            Explorar
            <IconAvancar className="size-6" />
          </span>
        ) : (
          <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-creme-50/20 px-4 font-titulo text-corpo font-semibold">
            <IconEmBreve className="size-5" />
            Em breve
          </span>
        )}
      </span>
    </motion.button>
  );
}
