import { IconRanking } from "../components/ui/icons";
import { GameShell } from "../layouts/GameShell";

/** Ranking local de demonstração. A lista chega na fase 6 (`data/rankingDemo.ts`). */
export function Ranking() {
  return (
    <GameShell titulo="Ranking">
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <span className="flex size-24 items-center justify-center rounded-full bg-madeira text-creme-50 shadow-cartao">
          <IconRanking className="size-14" />
        </span>
        <h2 className="font-titulo text-subtitulo font-semibold text-mata-900">Em breve!</h2>
        <p className="max-w-sm text-corpo text-tinta-suave">
          Aqui você vai ver quem encontrou mais aves nos passeios.
        </p>
      </div>
    </GameShell>
  );
}
