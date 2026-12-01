import { useCallback, useEffect, useMemo, useReducer, type ReactNode } from "react";
import { siteExiste } from "../data/sites";
import type { Dificuldade, Perfil } from "../data/types";
import { definirMudo, unlockAudio } from "../lib/audio";
import { definirMudoTrilha, iniciarMusica, narrar } from "../lib/trilhaSonora";
import { SessaoContext, estadoInicial, reduzirSessao, type PersistidoSessao, type Sessao } from "./sessao";

const CHAVE_SOM = "aves:som";
const CHAVE_PERFIL = "aves:perfil";
const CHAVE_SITE = "aves:site";

// localStorage é opcional: em aba anônima ou bloqueio, segue só em memória.
function ler(chave: string): string | null {
  try {
    return localStorage.getItem(chave);
  } catch {
    return null;
  }
}

function gravar(chave: string, valor: string | null): void {
  try {
    if (valor === null) localStorage.removeItem(chave);
    else localStorage.setItem(chave, valor);
  } catch {
    // sem localStorage: ignora
  }
}

/** Lê o perfil salvo, descartando qualquer coisa fora do formato. */
function lerPerfil(): Perfil | null {
  const bruto = ler(CHAVE_PERFIL);
  if (!bruto) return null;
  try {
    const dado: unknown = JSON.parse(bruto);
    if (typeof dado !== "object" || dado === null) return null;
    const { apelido, publico } = dado as Record<string, unknown>;
    if (publico !== "crianca" && publico !== "adulto") return null;
    return { apelido: typeof apelido === "string" && apelido.trim() ? apelido : null, publico };
  } catch {
    return null;
  }
}

function lerPersistido(): PersistidoSessao {
  const site = ler(CHAVE_SITE);
  return {
    somLigado: ler(CHAVE_SOM) !== "desligado",
    perfil: lerPerfil(),
    siteId: site && siteExiste(site) ? site : null,
  };
}

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [estado, dispatch] = useReducer(reduzirSessao, undefined, () => estadoInicial(lerPersistido()));
  const { iniciado, progresso, vistas, perfil, siteId, partida, conquistas, recorde } = estado;
  const { somLigado } = progresso;

  // mantém o player e o localStorage em dia com a escolha de som
  useEffect(() => {
    definirMudo(!somLigado);
    definirMudoTrilha(!somLigado);
    gravar(CHAVE_SOM, somLigado ? "ligado" : "desligado");
  }, [somLigado]);

  useEffect(() => {
    gravar(CHAVE_PERFIL, perfil ? JSON.stringify(perfil) : null);
  }, [perfil]);

  useEffect(() => {
    gravar(CHAVE_SITE, siteId);
  }, [siteId]);

  const iniciar = useCallback(() => {
    unlockAudio(); // precisa rodar dentro do gesto
    iniciarMusica();
    narrar("boasVindas");
    dispatch({ tipo: "iniciar" });
  }, []);

  const alternarSom = useCallback(() => {
    unlockAudio(); // o toque no botão de som também é um gesto válido
    dispatch({ tipo: "alternarSom" });
  }, []);

  const definirDificuldade = useCallback((dificuldade: Dificuldade) => {
    dispatch({ tipo: "definirDificuldade", dificuldade });
  }, []);

  const descobrir = useCallback((aveIds: string[]) => {
    dispatch({ tipo: "descobrir", aveIds, data: new Date().toISOString() });
  }, []);

  const marcarVistas = useCallback(() => {
    dispatch({ tipo: "marcarVistas" });
  }, []);

  const somarRodada = useCallback((pontos: number, melhorSequencia: number) => {
    dispatch({ tipo: "somarRodada", pontos, melhorSequencia });
  }, []);

  const definirPerfil = useCallback((novo: Perfil) => {
    dispatch({ tipo: "definirPerfil", perfil: novo });
  }, []);

  const escolherSite = useCallback((id: string) => {
    dispatch({ tipo: "escolherSite", siteId: id });
  }, []);

  const iniciarPartida = useCallback(() => {
    dispatch({ tipo: "iniciarPartida" });
  }, []);

  const visitarPonto = useCallback((pontoId: string) => {
    dispatch({ tipo: "visitarPonto", pontoId });
  }, []);

  const registrarNaPartida = useCallback((aveId: string, pontos: number, sequencia: number) => {
    dispatch({ tipo: "registrarNaPartida", aveId, pontos, sequencia });
  }, []);

  const encerrarPartida = useCallback(() => {
    dispatch({ tipo: "encerrarPartida" });
  }, []);

  const valor = useMemo<Sessao>(
    () => ({
      iniciado,
      progresso,
      vistas,
      somLigado,
      iniciar,
      alternarSom,
      definirDificuldade,
      descobrir,
      marcarVistas,
      somarRodada,
      perfil,
      siteId,
      partida,
      conquistas,
      recorde,
      definirPerfil,
      escolherSite,
      iniciarPartida,
      visitarPonto,
      registrarNaPartida,
      encerrarPartida,
    }),
    [
      iniciado,
      progresso,
      vistas,
      somLigado,
      iniciar,
      alternarSom,
      definirDificuldade,
      descobrir,
      marcarVistas,
      somarRodada,
      perfil,
      siteId,
      partida,
      conquistas,
      recorde,
      definirPerfil,
      escolherSite,
      iniciarPartida,
      visitarPonto,
      registrarNaPartida,
      encerrarPartida,
    ],
  );

  return <SessaoContext value={valor}>{children}</SessaoContext>;
}
