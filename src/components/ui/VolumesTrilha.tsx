import { useSyncExternalStore, type ReactNode } from "react";
import { temMusica, temNarracao } from "../../data/marca";
import { assinarVolumes, definirVolume, getVolumes, type CanalTrilha } from "../../lib/trilhaSonora";
import { useSessao } from "../../store/sessao";
import { IconMusica, IconNarracao } from "./icons";

/** Volumes separados de música e narração. Só aparece quando há arquivo do cliente. */
export function VolumesTrilha() {
  const volumes = useSyncExternalStore(assinarVolumes, getVolumes, getVolumes);
  const { somLigado } = useSessao();
  if (!temMusica && !temNarracao) return null;

  return (
    <section
      aria-labelledby="titulo-volumes"
      className="flex flex-col gap-2 rounded-cartao bg-creme-50 p-4 shadow-cartao"
    >
      <h2 id="titulo-volumes" className="font-titulo text-botao font-semibold text-mata-900">
        Sons
      </h2>
      {!somLigado && <p className="text-corpo text-tinta-suave">O som está desligado.</p>}
      {temMusica && (
        <Controle canal="musica" rotulo="Música" icone={<IconMusica className="size-7" />} valor={volumes.musica} />
      )}
      {temNarracao && (
        <Controle canal="narracao" rotulo="Narração" icone={<IconNarracao className="size-7" />} valor={volumes.narracao} />
      )}
    </section>
  );
}

type ControleProps = { canal: CanalTrilha; rotulo: string; icone: ReactNode; valor: number };

function Controle({ canal, rotulo, icone, valor }: ControleProps) {
  const id = `volume-${canal}`;
  return (
    <div className="flex min-h-toque items-center gap-3">
      <label htmlFor={id} className="flex w-32 items-center gap-2 font-titulo text-corpo font-semibold text-mata-900">
        <span className="text-mata-700">{icone}</span>
        {rotulo}
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={10}
        value={Math.round(valor * 100)}
        onChange={(e) => definirVolume(canal, Number(e.target.value) / 100)}
        aria-valuetext={`${Math.round(valor * 100)}%`}
        className="h-toque flex-1 cursor-pointer accent-mata-700"
      />
    </div>
  );
}
