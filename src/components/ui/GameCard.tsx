import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { sfx } from "../../lib/sfx";
import { aves } from "../../data/aves";
import type { Jogo, JogoId } from "../../data/jogos";
import { useSessao } from "../../store/sessao";
import { IconAlbum, IconCanto, IconPasseio, IconRanking, IconSilhueta } from "./icons";

const icones: Record<JogoId, typeof IconSilhueta> = {
  silhueta: IconSilhueta,
  canto: IconCanto,
  passeio: IconPasseio,
  album: IconAlbum,
  ranking: IconRanking,
};

const cores: Record<Jogo["cor"], string> = {
  saira: "bg-saira",
  sabia: "bg-sabia",
  folha: "bg-folha-600",
  terracota: "bg-terracota",
  madeira: "bg-madeira",
};

/** `destaque`: Passeio, grande e verde; `normal`: cartão em grade; `compacto`: linha (Treinos). */
type Tamanho = "destaque" | "normal" | "compacto";

type GameCardProps = { jogo: Jogo; indice: number; tamanho?: Tamanho };

const estilos: Record<Tamanho, string> = {
  destaque:
    "madeira min-h-36 flex-row items-center gap-5 p-6",
  normal: "min-h-40 flex-col items-start gap-3 bg-creme-50 p-5 shadow-cartao ring-2 ring-creme-200",
  compacto: "min-h-toque flex-row items-center gap-3 bg-creme-50 p-3 shadow-cartao ring-2 ring-creme-200",
};

/** Cartão do menu do site. */
export function GameCard({ jogo, indice, tamanho = "normal" }: GameCardProps) {
  const navigate = useNavigate();
  const { progresso } = useSessao();
  const Icone = icones[jogo.id];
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
        className={`flex shrink-0 items-center justify-center rounded-botao text-creme-50 ${
          destaque ? "size-20 bg-mata-900/30" : compacto ? "size-12" : "size-16"
        } ${destaque ? "" : cores[jogo.cor]}`}
      >
        <Icone className={destaque ? "size-12" : compacto ? "size-7" : "size-10"} />
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span
          className={`font-titulo font-semibold ${destaque ? "text-titulo" : compacto ? "text-botao text-mata-900" : "text-subtitulo text-mata-900"}`}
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
          className="mt-auto rounded-full bg-mata-900 px-3 py-1 font-titulo text-corpo font-semibold text-creme-50"
          aria-label={`${descobertas} de ${totalAves} aves descobertas`}
        >
          {descobertas}/{totalAves} aves
        </span>
      )}
    </motion.button>
  );
}
