import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { Button } from "./Button";
import { FotoFundo } from "./FotoFundo";
import { IconVoltar } from "./icons";
import { SoundToggle } from "./SoundToggle";

const FOTO_LODGE = "/lodge/lodge-1.webp";
const ALT_FOTO_LODGE = "Vista do Altos de Lumiar Birding Lodge";

type CabecalhoFotoProps = {
  /** Linha pequena acima do título (ex.: nome do lodge ou do site). */
  sobretitulo: string;
  titulo: string;
  foto?: string | null;
  /** Rota do botão voltar; omitido = sem botão. */
  voltarPara?: string;
  children?: ReactNode;
};

/** Cabeçalho das telas de entrada: foto do lodge com gradiente, voltar, som e título. */
export function CabecalhoFoto({ sobretitulo, titulo, foto = FOTO_LODGE, voltarPara, children }: CabecalhoFotoProps) {
  const navigate = useNavigate();
  return (
    <header className="relative min-h-56 overflow-hidden bg-mata-900 text-creme-50">
      <FotoFundo src={foto} alt={ALT_FOTO_LODGE} />
      <div className="absolute inset-0 bg-linear-to-t from-mata-950/90 via-mata-900/40 to-mata-900/20" />
      <div className="pt-safe px-safe relative mx-auto flex min-h-56 w-full max-w-conteudo flex-col pb-8">
        <div className="flex items-center justify-between gap-3">
          {voltarPara ? (
            <Button variante="secundario" onClick={() => navigate(voltarPara)} aria-label="Voltar" className="px-0">
              <IconVoltar className="size-8" />
            </Button>
          ) : (
            <span />
          )}
          <SoundToggle />
        </div>
        <div className="mt-auto pt-6">
          <p className="font-titulo text-botao font-medium text-canario">{sobretitulo}</p>
          <h1 className="text-titulo font-bold drop-shadow-md">{titulo}</h1>
          {children}
        </div>
      </div>
    </header>
  );
}
