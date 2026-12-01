import { Link, Navigate, useNavigate } from "react-router";
import { CabecalhoFoto } from "../components/ui/CabecalhoFoto";
import { GameCard } from "../components/ui/GameCard";
import { VolumesTrilha } from "../components/ui/VolumesTrilha";
import { Arte } from "../components/ui/Arte";
import { IconEditar, IconLocal, IconTreino } from "../components/ui/icons";
import { atividades, passeio, treinos } from "../data/jogos";
import { getSite, siteExiste } from "../data/sites";
import { useSessao } from "../store/sessao";

const ROTULO_PUBLICO = { crianca: "Criança", adulto: "Observador adulto" } as const;

/** Menu do site: Passeio em destaque; Álbum, Ranking, Treinos e Créditos menores. */
export function Menu() {
  const { perfil, siteId } = useSessao();
  const navigate = useNavigate();

  if (!siteId || !siteExiste(siteId) || !getSite(siteId).jogavel) return <Navigate to="/sites" replace />;
  if (!perfil) return <Navigate to="/perfil" replace />;

  const site = getSite(siteId);

  return (
    <div className="fundo-campo flex min-h-dvh flex-col">
      <CabecalhoFoto
        sobretitulo={site.nome}
        titulo={perfil.apelido ? `Olá, ${perfil.apelido}!` : "Vamos explorar?"}
      >
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/perfil")}
            aria-label={`Perfil: ${ROTULO_PUBLICO[perfil.publico]}. Trocar perfil`}
            className="botao-cartoon inline-flex min-h-toque items-center gap-2 rounded-full bg-creme-50 py-1 pr-4 pl-1 font-titulo text-corpo font-semibold text-mata-900 [text-shadow:none]"
          >
            <Arte nome={perfil.publico === "crianca" ? "crianca" : "adulto"} className="size-11 rounded-full bg-folha-400/40" />
            {ROTULO_PUBLICO[perfil.publico]}
            <IconEditar className="size-5 opacity-80" />
          </button>
          <button
            type="button"
            onClick={() => navigate("/sites")}
            className="botao-cartoon inline-flex min-h-toque items-center gap-2 rounded-full bg-creme-50 py-1 pr-4 pl-1 font-titulo text-corpo font-semibold text-mata-900 [text-shadow:none]"
          >
            <IconLocal className="ml-3 size-6 text-terracota" />
            Trocar site
          </button>
        </div>
      </CabecalhoFoto>

      <main className="px-safe relative mx-auto -mt-4 flex w-full max-w-conteudo flex-1 flex-col gap-4">
        <GameCard jogo={passeio} indice={0} tamanho="destaque" />

        <ul className="grid grid-cols-2 gap-4">
          {atividades.map((jogo, indice) => (
            <li key={jogo.id} className="flex">
              <GameCard jogo={jogo} indice={indice + 1} />
            </li>
          ))}
        </ul>

        <section aria-labelledby="titulo-treinos" className="mt-2 flex flex-col gap-3">
          <h2
            id="titulo-treinos"
            className="selo flex items-center gap-2 self-start rounded-full bg-mata-900 px-4 py-1 font-titulo text-botao font-semibold text-creme-50"
          >
            <IconTreino className="size-6 text-canario" />
            Treinos
          </h2>
          <ul className="grid grid-cols-2 gap-3">
            {treinos.map((jogo, indice) => (
              <li key={jogo.id} className="flex">
                <GameCard jogo={jogo} indice={indice + 3} tamanho="compacto" />
              </li>
            ))}
          </ul>
        </section>

        <VolumesTrilha />
      </main>

      <footer className="pb-safe px-safe flex justify-center pt-6">
        <Link
          to="/creditos"
          className="botao-cartoon inline-flex min-h-toque items-center rounded-full bg-creme-50 px-5 font-titulo text-corpo font-semibold text-mata-900"
        >
          Créditos
        </Link>
      </footer>
    </div>
  );
}
