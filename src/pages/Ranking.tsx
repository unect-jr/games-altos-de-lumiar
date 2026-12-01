import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/Button";
import { Arte } from "../components/ui/Arte";
import { IconPasseio } from "../components/ui/icons";
import { ordenarRanking, rankingDemo } from "../data/rankingDemo";
import { getSite, SITE_PADRAO } from "../data/sites";
import { GameShell } from "../layouts/GameShell";
import { useSessao } from "../store/sessao";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Cores do pódio (1º, 2º, 3º); o número vai junto, então não depende só da cor. */
const PODIO = ["bg-canario text-mata-950", "bg-creme-200 text-mata-900", "bg-madeira text-creme-50"];

/** Ranking local de demonstração: apelidos fictícios + o melhor passeio do jogador. */
export function Ranking() {
  const { perfil, recorde, siteId } = useSessao();
  const navigate = useNavigate();
  const site = getSite(siteId ?? SITE_PADRAO);
  const nomeJogador = perfil?.apelido ?? "Você";

  const linhas = ordenarRanking(
    recorde ? [...rankingDemo, { apelido: nomeJogador, ...recorde, jogador: true }] : rankingDemo,
  );

  return (
    <GameShell titulo={`Ranking · ${site.nome}`}>
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="madeira flex items-center gap-3 rounded-cartao p-3 pl-2">
          <Arte nome="ranking" className="anim-flutuar -my-4 size-20 shrink-0" />
          <p className="font-titulo text-botao font-semibold">
            {recorde
              ? `Seu melhor passeio: ${recorde.aves} ${recorde.aves === 1 ? "ave" : "aves"} e ★ ${recorde.pontos} pontos.`
              : "Faça um passeio e encerre para entrar no ranking!"}
          </p>
        </div>

        <ol aria-label="Ranking" className="-mx-2 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2 py-1 [touch-action:pan-y]">
          {linhas.map((linha, i) => (
            <motion.li
              key={linha.jogador ? "jogador" : linha.apelido}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.05 * i, ease: EASE }}
              aria-current={linha.jogador ? "true" : undefined}
              className={`painel flex items-center gap-3 rounded-botao p-2 pr-4 ${
                linha.jogador ? "bg-[#e6f6d2] outline-4 outline-offset-2 outline-folha-500" : ""
              }`}
            >
              <span
                className={`selo flex size-12 shrink-0 items-center justify-center rounded-full font-titulo text-botao font-bold ${
                  PODIO[i] ?? "bg-creme-100 text-mata-900"
                }`}
              >
                {i + 1}º
              </span>
              <span className="min-w-0 flex-1 truncate font-titulo text-botao font-semibold text-mata-900">
                {linha.apelido}
                {linha.jogador && perfil?.apelido && <span className="text-corpo text-tinta-suave"> (você)</span>}
              </span>
              <span className="text-right text-corpo leading-tight text-tinta-suave">
                <span className="block font-titulo text-botao font-semibold text-mata-900">
                  {linha.aves} {linha.aves === 1 ? "ave" : "aves"}
                </span>
                ★ {linha.pontos}
              </span>
            </motion.li>
          ))}
        </ol>

        <div className="flex flex-col items-center gap-2 pb-2">
          <Button onClick={() => navigate("/passeio")}>
            <IconPasseio className="size-7" /> Passear
          </Button>
          <p className="selo rounded-full bg-creme-50 px-4 py-1 text-corpo text-tinta-suave">Ranking de demonstração: os outros nomes são de mentirinha.</p>
        </div>
      </div>
    </GameShell>
  );
}
