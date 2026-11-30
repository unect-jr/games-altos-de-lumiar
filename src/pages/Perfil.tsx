import { useState, type ReactNode } from "react";
import { motion } from "motion/react";
import { Navigate, useNavigate } from "react-router";
import { CabecalhoFoto } from "../components/ui/CabecalhoFoto";
import { IconBinoculo, IconCrianca } from "../components/ui/icons";
import { getSite, siteExiste } from "../data/sites";
import type { Publico } from "../data/types";
import { useSessao } from "../store/sessao";

const EASE = [0.22, 1, 0.36, 1] as const;
const APELIDO_MAX = 16;

type OpcaoPublico = { publico: Publico; titulo: string; descricao: string; icone: ReactNode; cor: string };

const opcoes: OpcaoPublico[] = [
  {
    publico: "crianca",
    titulo: "Criança",
    descricao: "Começa no nível Fácil",
    icone: <IconCrianca className="size-12" />,
    cor: "bg-sabia",
  },
  {
    publico: "adulto",
    titulo: "Observador adulto",
    descricao: "Começa no nível Médio",
    icone: <IconBinoculo className="size-12" />,
    cor: "bg-saira",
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
    <div className="flex min-h-dvh flex-col">
      <CabecalhoFoto sobretitulo={getSite(siteId).nome} titulo="Quem vai explorar?" voltarPara="/sites" />
      <main className="pb-safe px-safe relative mx-auto -mt-4 flex w-full max-w-conteudo flex-1 flex-col gap-6">
        <label className="flex flex-col gap-2 rounded-cartao bg-creme-50 p-5 shadow-cartao ring-2 ring-creme-200">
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
            className="min-h-toque rounded-botao border-2 border-creme-200 bg-white px-4 text-botao text-tinta outline-none focus:border-folha-500"
          />
          <span className="text-corpo text-tinta-suave">Não use seu nome de verdade. Fica só neste aparelho.</span>
        </label>

        <section aria-labelledby="titulo-publico" className="flex flex-col gap-3">
          <h2 id="titulo-publico" className="font-titulo text-subtitulo font-semibold text-mata-900">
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
                    className={`flex min-h-32 w-full items-center gap-4 rounded-cartao bg-creme-50 p-5 text-left shadow-cartao ring-2 ${
                      atual ? "ring-4 ring-folha-500" : "ring-creme-200"
                    }`}
                  >
                    <span
                      className={`flex size-20 shrink-0 items-center justify-center rounded-botao text-creme-50 ${opcao.cor}`}
                    >
                      {opcao.icone}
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
