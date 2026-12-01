import { useState } from "react";
import { motion } from "motion/react";
import { Navigate, useNavigate } from "react-router";
import { CabecalhoFoto } from "../components/ui/CabecalhoFoto";
import { Arte, type NomeArte } from "../components/ui/Arte";
import { getSite, siteExiste } from "../data/sites";
import type { Publico } from "../data/types";
import { useSessao } from "../store/sessao";

const EASE = [0.22, 1, 0.36, 1] as const;
const APELIDO_MAX = 16;

type OpcaoPublico = { publico: Publico; titulo: string; descricao: string; arte: NomeArte; cor: string };

const opcoes: OpcaoPublico[] = [
  {
    publico: "crianca",
    titulo: "Criança",
    descricao: "Começa no nível Fácil",
    arte: "crianca",
    cor: "bg-sabia/30",
  },
  {
    publico: "adulto",
    titulo: "Observador adulto",
    descricao: "Começa no nível Médio",
    arte: "adulto",
    cor: "bg-saira/30",
  },
];

/** HU 02: apelido opcional e público. Tocar no público já salva e segue para o menu. */
export function Perfil() {
  const { perfil, siteId, definirPerfil } = useSessao();
  const navigate = useNavigate();
  const [apelido, setApelido] = useState(perfil?.apelido ?? "");

  if (!siteId || !siteExiste(siteId)) return <Navigate to="/sites" replace />;

  function escolher(publico: Publico) {
    const limpo = apelido.trim();
    definirPerfil({ apelido: limpo || null, publico });
    navigate("/menu");
  }

  return (
    <div className="fundo-campo flex min-h-dvh flex-col">
      <CabecalhoFoto sobretitulo={getSite(siteId).nome} titulo="Quem vai explorar?" voltarPara="/sites" />
      <main className="pb-safe px-safe relative mx-auto -mt-4 flex w-full max-w-conteudo flex-1 flex-col gap-6">
        <label className="painel flex flex-col gap-2 rounded-cartao p-5">
          <span className="font-titulo text-botao font-semibold text-mata-900">
            Seu apelido <span className="text-corpo font-normal text-tinta-suave">(se quiser)</span>
          </span>
          <input
            type="text"
            value={apelido}
            onChange={(evento) => setApelido(evento.target.value.slice(0, APELIDO_MAX))}
            onKeyDown={(evento) => {
              if (evento.key === "Enter") evento.currentTarget.blur();
            }}
            maxLength={APELIDO_MAX}
            placeholder="Ex.: Tucano Veloz"
            autoComplete="off"
            autoCapitalize="words"
            spellCheck={false}
            enterKeyHint="done"
            className="min-h-toque rounded-botao border-3 border-tinta bg-white px-4 text-botao text-tinta shadow-[inset_0_3px_0_rgb(31_42_34/0.12)] outline-none focus:border-folha-600"
          />
          <span className="text-corpo text-tinta-suave">Não use seu nome de verdade. Fica só neste aparelho.</span>
        </label>

        <section aria-labelledby="titulo-publico" className="flex flex-col gap-3">
          <h2 id="titulo-publico" className="titulo-jogo text-subtitulo [-webkit-text-stroke-width:4px]">
            Escolha como jogar
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {opcoes.map((opcao, indice) => {
              const atual = perfil?.publico === opcao.publico;
              return (
                <motion.li
                  key={opcao.publico}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.08 * indice, ease: EASE }}
                  className="flex"
                >
                  <motion.button
                    type="button"
                    onClick={() => escolher(opcao.publico)}
                    whileTap={{ scale: 0.96 }}
                    aria-pressed={atual}
                    className={`painel botao-cartoon flex min-h-32 w-full items-center gap-4 rounded-cartao p-4 text-left ${
                      atual ? "outline-4 outline-offset-2 outline-folha-500" : ""
                    }`}
                  >
                    <span
                      className={`flex size-24 shrink-0 items-end justify-center overflow-hidden rounded-full border-3 border-tinta ${opcao.cor}`}
                    >
                      <Arte nome={opcao.arte} className="size-[5.5rem]" />
                    </span>
                    <span className="flex flex-col gap-1">
                      <span className="font-titulo text-subtitulo font-semibold text-mata-900">{opcao.titulo}</span>
                      <span className="text-corpo text-tinta-suave">{opcao.descricao}</span>
                    </span>
                  </motion.button>
                </motion.li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}
