import { Link, Navigate, useNavigate } from "react-router";
import { CabecalhoFoto } from "../components/ui/CabecalhoFoto";
import { GameCard } from "../components/ui/GameCard";
import { VolumesTrilha } from "../components/ui/VolumesTrilha";
import { IconBinoculo, IconCrianca, IconEditar, IconLocal, IconTreino } from "../components/ui/icons";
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
  const IconePublico = perfil.publico === "crianca" ? IconCrianca : IconBinoculo;

  return (
    <div className="flex min-h-dvh flex-col">
      <CabecalhoFoto
        sobretitulo={site.nome}
        titulo={perfil.apelido ? `Olá, ${perfil.apelido}!` : "Vamos explorar?"}
        foto={site.foto}
      >
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate("/perfil")}
            aria-label={`Perfil: ${ROTULO_PUBLICO[perfil.publico]}. Trocar perfil`}
            className="inline-flex min-h-toque items-center gap-2 rounded-full bg-creme-50/20 px-4 font-titulo text-corpo font-semibold backdrop-blur-sm active:bg-creme-50/30"
          >
            <IconePublico className="size-6" />
            {ROTULO_PUBLICO[perfil.publico]}
            <IconEditar className="size-5 opacity-80" />
          </button>
          <button
            type="button"
            onClick={() => navigate("/sites")}
            className="inline-flex min-h-toque items-center gap-2 rounded-full bg-creme-50/20 px-4 font-titulo text-corpo font-semibold backdrop-blur-sm active:bg-creme-50/30"
          >
            <IconLocal className="size-6" />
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
            className="flex items-center gap-2 font-titulo text-botao font-semibold text-mata-900"
          >
            <IconTreino className="size-6 text-mata-700" />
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
          className="inline-flex min-h-toque items-center rounded-botao px-4 text-corpo text-tinta-suave underline underline-offset-4"
        >
          Créditos
        </Link>
      </footer>
    </div>
  );
}
