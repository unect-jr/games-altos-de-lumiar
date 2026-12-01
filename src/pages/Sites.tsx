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
    <div className="fundo-campo flex min-h-dvh flex-col">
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
      className={`relative flex min-h-48 w-full flex-col justify-end overflow-hidden rounded-cartao p-4 text-left text-creme-50 ${
        jogavel ? "botao-cartoon bg-mata-700 outline-4 outline-offset-2 outline-canario" : "cursor-default border-3 border-tinta bg-mata-900"
      }`}
    >
      <img
        src={site.arte}
        alt=""
        aria-hidden
        draggable={false}
        className={`absolute inset-0 size-full object-cover ${jogavel ? "" : "brightness-75 grayscale-[60%]"}`}
      />
      <div className="absolute inset-0 bg-linear-to-t from-mata-950/85 via-mata-900/10 to-transparent" />
      {site.foto && (
        // foto real do lodge como "polaroid" presa no canto
        <span className="absolute top-3 right-3 h-20 w-24 rotate-6 border-3 border-tinta bg-creme-50 p-1 pb-3 shadow-[0_4px_0_var(--color-tinta)]">
          <span className="relative block size-full overflow-hidden bg-mata-700">
            <FotoFundo src={site.foto} alt="" />
          </span>
        </span>
      )}
      <span className="titulo-jogo relative text-subtitulo [-webkit-text-stroke-width:4px]">{site.nome}</span>
      <span className="relative mt-3 inline-flex items-center gap-2 self-start">
        {jogavel ? (
          <span className="selo inline-flex min-h-12 items-center gap-1 rounded-full bg-canario px-4 font-titulo text-botao font-semibold text-mata-950 [text-shadow:none]">
            Explorar
            <IconAvancar className="size-6" />
          </span>
        ) : (
          <span className="selo inline-flex min-h-10 items-center gap-2 rounded-full bg-creme-100 px-4 font-titulo text-corpo font-semibold text-mata-900">
            <IconEmBreve className="size-5" />
            Em breve
          </span>
        )}
      </span>
    </motion.button>
  );
}
