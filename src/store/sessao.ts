import { createContext, useContext } from "react";
import { getSite } from "../data/sites";
import type { Dificuldade, Partida, Perfil, Progresso, Publico, Recorde } from "../data/types";
import { conquistasNovas } from "../game/conquistas";
import { DIFICULDADE_PADRAO } from "../quiz/montarRodada";

// Store da sessão: Context + useReducer. Tudo em memória;
// som, perfil e site são lembrados (localStorage, no Provider).

/** Dificuldade inicial de cada público (HU 13). */
export const DIFICULDADE_DO_PUBLICO: Record<Publico, Dificuldade> = {
  crianca: "facil",
  adulto: "medio",
};

export type EstadoSessao = {
  /** O usuário já tocou em "Toque para começar" nesta sessão. */
  iniciado: boolean;
  progresso: Progresso;
  /** Aves já vistas no Álbum (as outras ganham o selo "Nova!"). */
  vistas: string[];
  perfil: Perfil | null;
  siteId: string | null;
  /** Passeio em andamento (`null` fora do Passeio). */
  partida: Partida | null;
  /** Conquistas já ganhas nesta sessão (não se repetem). */
  conquistas: string[];
  /** Melhor passeio encerrado (linha do jogador no ranking). */
  recorde: Recorde | null;
};

export type AcaoSessao =
  | { tipo: "iniciar" }
  | { tipo: "alternarSom" }
  | { tipo: "definirDificuldade"; dificuldade: Dificuldade }
  | { tipo: "descobrir"; aveIds: string[]; data: string }
  | { tipo: "marcarVistas" }
  | { tipo: "somarRodada"; pontos: number; melhorSequencia: number }
  | { tipo: "definirPerfil"; perfil: Perfil }
  | { tipo: "escolherSite"; siteId: string }
  | { tipo: "iniciarPartida" }
  | { tipo: "visitarPonto"; pontoId: string }
  | { tipo: "registrarNaPartida"; aveId: string; pontos: number; sequencia: number }
  | { tipo: "encerrarPartida" };

export type PersistidoSessao = {
  somLigado: boolean;
  perfil: Perfil | null;
  siteId: string | null;
};

export function estadoInicial({ somLigado, perfil, siteId }: PersistidoSessao): EstadoSessao {
  return {
    iniciado: false,
    progresso: {
      descobertas: {},
      pontuacao: 0,
      melhorSequencia: 0,
      dificuldade: perfil ? DIFICULDADE_DO_PUBLICO[perfil.publico] : DIFICULDADE_PADRAO,
      somLigado,
    },
    vistas: [],
    perfil,
    siteId,
    partida: null,
    conquistas: [],
    recorde: null,
  };
}

function novaPartida(siteId: string): Partida {
  return { siteId, avesIdentificadas: [], pontosVisitados: [], pontos: 0, melhorSequencia: 0, conquistas: [] };
}

/** Adiciona sem repetir. */
function comItem(lista: string[], id: string): string[] {
  return lista.includes(id) ? lista : [...lista, id];
}

/** Confere as conquistas do passeio em andamento e guarda as novas. */
function comConquistas(estado: EstadoSessao): EstadoSessao {
  const { partida } = estado;
  if (!partida) return estado;
  const novas = conquistasNovas(
    { site: getSite(partida.siteId), partida, descobertas: estado.progresso.descobertas },
    estado.conquistas,
  );
  if (novas.length === 0) return estado;
  return {
    ...estado,
    conquistas: [...estado.conquistas, ...novas],
    partida: { ...partida, conquistas: [...partida.conquistas, ...novas] },
  };
}

/** Fica com o melhor passeio: mais aves e, no empate, mais pontos. */
function melhorRecorde(atual: Recorde | null, partida: Partida): Recorde | null {
  const novo = { aves: partida.avesIdentificadas.length, pontos: partida.pontos };
  if (novo.aves === 0 && novo.pontos === 0) return atual;
  if (!atual) return novo;
  return novo.aves > atual.aves || (novo.aves === atual.aves && novo.pontos > atual.pontos) ? novo : atual;
}

export function reduzirSessao(estado: EstadoSessao, acao: AcaoSessao): EstadoSessao {
  switch (acao.tipo) {
    case "descobrir":
    case "visitarPonto":
    case "registrarNaPartida":
      return comConquistas(reduzirBase(estado, acao));
    default:
      return reduzirBase(estado, acao);
  }
}

function reduzirBase(estado: EstadoSessao, acao: AcaoSessao): EstadoSessao {
  const { progresso } = estado;
  switch (acao.tipo) {
    case "iniciar":
      return estado.iniciado ? estado : { ...estado, iniciado: true };
    case "alternarSom":
      return { ...estado, progresso: { ...progresso, somLigado: !progresso.somLigado } };
    case "definirDificuldade":
      return { ...estado, progresso: { ...progresso, dificuldade: acao.dificuldade } };
    case "descobrir": {
      const novas = acao.aveIds.filter((id) => !(id in progresso.descobertas));
      if (novas.length === 0) return estado;
      const descobertas = { ...progresso.descobertas };
      novas.forEach((id) => (descobertas[id] = acao.data));
      return { ...estado, progresso: { ...progresso, descobertas } };
    }
    case "marcarVistas": {
      const ids = Object.keys(progresso.descobertas);
      if (ids.length === estado.vistas.length) return estado;
      return { ...estado, vistas: ids };
    }
    case "somarRodada":
      return {
        ...estado,
        progresso: {
          ...progresso,
          pontuacao: progresso.pontuacao + acao.pontos,
          melhorSequencia: Math.max(progresso.melhorSequencia, acao.melhorSequencia),
        },
      };
    case "definirPerfil":
      return {
        ...estado,
        perfil: acao.perfil,
        progresso: { ...progresso, dificuldade: DIFICULDADE_DO_PUBLICO[acao.perfil.publico] },
      };
    case "escolherSite":
      if (estado.siteId === acao.siteId) return estado;
      return { ...estado, siteId: acao.siteId, partida: null, recorde: null };
    case "iniciarPartida":
      if (!estado.siteId) return estado;
      return { ...estado, partida: novaPartida(estado.siteId) };
    case "visitarPonto": {
      const { partida } = estado;
      if (!partida || partida.pontosVisitados.includes(acao.pontoId)) return estado;
      return { ...estado, partida: { ...partida, pontosVisitados: [...partida.pontosVisitados, acao.pontoId] } };
    }
    case "registrarNaPartida": {
      const { partida } = estado;
      if (!partida) return estado;
      return {
        ...estado,
        partida: {
          ...partida,
          avesIdentificadas: comItem(partida.avesIdentificadas, acao.aveId),
          pontos: partida.pontos + acao.pontos,
          melhorSequencia: Math.max(partida.melhorSequencia, acao.sequencia),
        },
      };
    }
    case "encerrarPartida":
      if (!estado.partida) return estado;
      return { ...estado, partida: null, recorde: melhorRecorde(estado.recorde, estado.partida) };
  }
}

export type Sessao = {
  iniciado: boolean;
  progresso: Progresso;
  vistas: string[];
  /** Atalho para `progresso.somLigado`. */
  somLigado: boolean;
  iniciar: () => void;
  alternarSom: () => void;
  definirDificuldade: (dificuldade: Dificuldade) => void;
  /** Registra aves no Álbum (ignora as já descobertas). */
  descobrir: (aveIds: string[]) => void;
  /** Marca todas as descobertas como vistas no Álbum. */
  marcarVistas: () => void;
  /** Soma os pontos de uma rodada/encontro ao total da sessão. */
  somarRodada: (pontos: number, melhorSequencia: number) => void;
  perfil: Perfil | null;
  siteId: string | null;
  partida: Partida | null;
  conquistas: string[];
  recorde: Recorde | null;
  /** Salva o perfil e ajusta a dificuldade inicial pelo público. */
  definirPerfil: (perfil: Perfil) => void;
  /** Troca de site (encerra o passeio em andamento). */
  escolherSite: (siteId: string) => void;
  /** Começa um passeio novo no site atual. */
  iniciarPartida: () => void;
  visitarPonto: (pontoId: string) => void;
  /** Ave identificada no passeio: soma pontos e guarda a ave (o Álbum é com `descobrir`). */
  registrarNaPartida: (aveId: string, pontos: number, sequencia: number) => void;
  /** Fecha o passeio e atualiza o recorde do ranking. */
  encerrarPartida: () => void;
};

export const SessaoContext = createContext<Sessao | null>(null);

export function useSessao(): Sessao {
  const sessao = useContext(SessaoContext);
  if (!sessao) throw new Error("useSessao precisa estar dentro de <SessaoProvider>");
  return sessao;
}
