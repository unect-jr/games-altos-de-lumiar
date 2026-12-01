import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { sfx } from "../../lib/sfx";
import { aves } from "../../data/aves";
import type { Jogo, JogoId } from "../../data/jogos";
import { useSessao } from "../../store/sessao";
import { Arte, type NomeArte } from "./Arte";

const artes: Record<JogoId, NomeArte> = {
  silhueta: "silhueta",
  canto: "canto",
  passeio: "mascote",
  album: "album",
  ranking: "ranking",
};

const cores: Record<Jogo["cor"], string> = {
  saira: "bg-saira/25",
  sabia: "bg-sabia/25",
  folha: "bg-folha-400/40",
  terracota: "bg-terracota/25",
  madeira: "bg-pasto/35",
};

/** `destaque`: Passeio, grande e verde; `normal`: cartão em grade; `compacto`: linha (Treinos). */
type Tamanho = "destaque" | "normal" | "compacto";

type GameCardProps = { jogo: Jogo; indice: number; tamanho?: Tamanho };

const estilos: Record<Tamanho, string> = {
  destaque:
    "madeira botao-cartoon min-h-40 flex-row items-center gap-4 p-5",
  normal: "painel botao-cartoon min-h-40 flex-col items-start gap-2 p-4",
  compacto: "painel botao-cartoon min-h-toque flex-row items-center gap-3 p-2.5",
};

/** Cartão do menu do site. */
export function GameCard({ jogo, indice, tamanho = "normal" }: GameCardProps) {
  const navigate = useNavigate();
  const { progresso } = useSessao();
  const totalAves = aves.length;
  const descobertas = aves.filter((ave) => ave.id in progresso.descobertas).length;
  const destaque = tamanho === "destaque";
  const compacto = tamanho === "compacto";
  return (
    <motion.button
      type="button"
      onClick={() => {
        sfx("escolha");
        navigate(jogo.rota);
      }}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.08 * indice, ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.96 }}
      className={`flex w-full rounded-cartao text-left ${estilos[tamanho]}`}
    >
      <span
        className={`relative flex shrink-0 items-center justify-center rounded-full ${
          destaque ? "size-28 bg-creme-50/25" : compacto ? "size-14" : "size-20"
        } ${destaque ? "" : cores[jogo.cor]}`}
      >
        <Arte
          nome={artes[jogo.id]}
          className={destaque ? "anim-flutuar h-[120%] -translate-y-2" : compacto ? "size-12" : "size-[4.5rem]"}
        />
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span
          className={`font-titulo font-semibold ${destaque ? "titulo-jogo text-titulo [-webkit-text-stroke-width:5px]" : compacto ? "text-botao text-mata-900" : "text-subtitulo text-mata-900"}`}
        >
          {jogo.titulo}
        </span>
        {!compacto && (
          <span className={`leading-snug ${destaque ? "text-botao text-creme-100" : "text-corpo text-tinta-suave"}`}>
            {jogo.descricao}
          </span>
        )}
      </span>
      {jogo.id === "album" && (
        <span
          className="selo mt-auto rounded-full bg-mata-900 px-3 py-0.5 font-titulo text-corpo font-semibold text-creme-50"
          aria-label={`${descobertas} de ${totalAves} aves descobertas`}
        >
          {descobertas}/{totalAves} aves
        </span>
      )}
    </motion.button>
  );
}
