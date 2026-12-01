import { motion } from "motion/react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { Paisagem } from "../cena/Paisagem";
import { Particulas } from "../cena/Particulas";
import { Placa } from "../cena/Placa";
import { Button } from "./Button";
import { IconVoltar } from "./icons";
import { SoundToggle } from "./SoundToggle";

type CabecalhoFotoProps = {
  /** Linha pequena acima do título (ex.: nome do lodge ou do site). */
  sobretitulo: string;
  titulo: string;
  /** Rota do botão voltar; omitido = sem botão. */
  voltarPara?: string;
  children?: ReactNode;
};

/** Cabeçalho das telas de entrada: cenário ilustrado do vale e o título numa placa de madeira pendurada. */
export function CabecalhoFoto({ sobretitulo, titulo, voltarPara, children }: CabecalhoFotoProps) {
  const navigate = useNavigate();
  return (
    <header className="relative min-h-72 overflow-hidden bg-mata-900 text-creme-50">
      <Paisagem arvores />
      <Particulas polen={18} folhas={3} />
      <div className="pt-safe px-safe relative mx-auto flex min-h-72 w-full max-w-conteudo flex-col pb-10">
        <div className="flex items-center justify-between gap-3">
          {voltarPara ? (
            <Button variante="secundario" onClick={() => navigate(voltarPara)} aria-label="Voltar" className="rounded-full px-0">
              <IconVoltar className="size-8" />
            </Button>
          ) : (
            <span />
          )}
          <SoundToggle />
        </div>
        <motion.div
          className="mx-auto mt-auto w-full max-w-lg pt-4"
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 160, damping: 13, delay: 0.25 }}
        >
          <Placa pendurada>
            <p className="font-titulo text-botao font-semibold text-canario">{sobretitulo}</p>
            <h1 className="titulo-jogo text-titulo [-webkit-text-stroke-width:5px]">{titulo}</h1>
            {children}
          </Placa>
        </motion.div>
      </div>
    </header>
  );
}
