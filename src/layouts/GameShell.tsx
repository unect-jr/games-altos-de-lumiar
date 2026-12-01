import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/Button";
import { SoundToggle } from "../components/ui/SoundToggle";
import { IconVoltar } from "../components/ui/icons";

type GameShellProps = {
  titulo: string;
  /** Pontos da rodada; omitido = sem placar no cabeçalho. */
  pontos?: number;
  /** Páginas de leitura (ex.: Créditos): conteúdo rola na vertical. */
  rolavel?: boolean;
  /** Para onde o botão voltar leva (padrão: menu do site). */
  voltarPara?: string;
  children: ReactNode;
};

/** Moldura dos jogos: cabeçalho (voltar, título, pontos, som) e área em tela cheia, sem rolagem. */
export function GameShell({ titulo, pontos, rolavel = false, voltarPara = "/menu", children }: GameShellProps) {
  const navigate = useNavigate();
  return (
    <div className="fundo-campo flex h-dvh flex-col overflow-hidden">
      <header className="pt-safe px-safe madeira relative z-10 rounded-b-[1.4rem] border-t-0 pb-3">
        <div className="mx-auto flex w-full max-w-conteudo items-center gap-3">
          <Button variante="secundario" onClick={() => navigate(voltarPara)} aria-label="Voltar" className="rounded-full px-0">
            <IconVoltar className="size-8" />
          </Button>
          <h1 className="titulo-jogo flex-1 truncate text-subtitulo [-webkit-text-stroke-width:4px]">{titulo}</h1>
          {pontos !== undefined && (
            <span
              className="selo inline-flex items-center gap-1 rounded-full bg-canario px-4 py-1.5 font-titulo text-botao font-bold text-mata-950"
              aria-label={`${pontos} pontos`}
            >
              ★ {pontos}
            </span>
          )}
          <SoundToggle />
        </div>
      </header>
      <main
        className={`pb-safe px-safe mx-auto flex w-full max-w-conteudo flex-1 flex-col pt-4 ${
          rolavel ? "overflow-y-auto [touch-action:pan-y]" : "overflow-hidden [touch-action:none]"
        }`}
      >
        {children}
      </main>
    </div>
  );
}
