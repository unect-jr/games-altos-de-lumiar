// Estado da animação do mascote (lógica pura, sem Canvas nem React).
// As poses são números que "escorregam" até o alvo, então toda troca
// (andar ↔ parar ↔ pose de ponto ↔ binóculo) é suave.
import type { TipoPonto } from "../data/types";

/** Pose de corpo; "andar" vem sozinho do movimento. */
export type PoseMascote = "normal" | "subir" | "sentar" | "agachar";

/** Medidas do corpo, em unidades do desenho (32 = 1 tile), menos `elevacao` (em tiles). */
export type Corpo = {
  /** Comprimento da perna do quadril ao chão (8 em pé). */
  perna: number;
  /** Afastamento dos pés (de frente) ou do pé para a frente (de lado). */
  abertura: number;
  /** 0 = braços abaixados, 1 = binóculo nos olhos. */
  bracos: number;
  /** 0..1: tronquinho para sentar. */
  toco: number;
  /** Altura extra em tiles (piso da plataforma). */
  elevacao: number;
  /** Inclinação do tronco para a frente (rad). */
  inclinar: number;
};

const CORPO: Record<PoseMascote, Omit<Corpo, "bracos">> = {
  normal: { perna: 8, abertura: 0, toco: 0, elevacao: 0, inclinar: 0 },
  subir: { perna: 8, abertura: 0, toco: 0, elevacao: 0.32, inclinar: 0 },
  sentar: { perna: 3.5, abertura: 1.2, toco: 1, elevacao: 0, inclinar: 0 },
  agachar: { perna: 4.5, abertura: 2.4, toco: 0, elevacao: 0, inclinar: 0.14 },
};

const CHAVES = ["perna", "abertura", "bracos", "toco", "elevacao", "inclinar"] as const;

export function poseDoPonto(tipo: TipoPonto): PoseMascote {
  if (tipo === "plataforma") return "subir";
  if (tipo === "deck") return "agachar";
  return "sentar";
}

export type AnimMascote = {
  pose: PoseMascote;
  binoculo: boolean;
  corpo: Corpo;
  /** 0..1: quanto do ciclo de caminhada aparece. */
  andar: number;
  /** Relógio interno (ms). */
  tempo: number;
  proximaPiscada: number;
};

export function criarAnimMascote(): AnimMascote {
  return {
    pose: "normal",
    binoculo: false,
    corpo: { ...CORPO.normal, bracos: 0 },
    andar: 0,
    tempo: 0,
    proximaPiscada: 2500,
  };
}

export function definirPose(anim: AnimMascote, pose: PoseMascote, binoculo = false) {
  anim.pose = pose;
  anim.binoculo = binoculo;
}

/** Tempo (ms) para chegar a ~63% do alvo. */
const SUAVE_POSE = 80;
const SUAVE_ANDAR = 40;
const PISCADA_MS = 130;

export function atualizarMascote(anim: AnimMascote, dtMs: number, andando: boolean) {
  anim.tempo += dtMs;
  const alvo = andando ? CORPO.normal : CORPO[anim.pose];
  const k = 1 - Math.exp(-dtMs / SUAVE_POSE);
  for (const chave of CHAVES) {
    const destino = chave === "bracos" ? (anim.binoculo && !andando ? 1 : 0) : alvo[chave];
    anim.corpo[chave] += (destino - anim.corpo[chave]) * k;
  }
  anim.andar += ((andando ? 1 : 0) - anim.andar) * (1 - Math.exp(-dtMs / SUAVE_ANDAR));
  if (anim.tempo > anim.proximaPiscada + PISCADA_MS) {
    anim.proximaPiscada = anim.tempo + 2500 + Math.random() * 2500;
  }
}

export type QuadroMascote = Corpo & {
  /** -1..1: qual perna vai à frente / levantada. */
  passo: number;
  /** 0..1: corpo sobe no meio do passo. */
  sobe: number;
  /** -1..1: respiração (só parado). */
  respira: number;
  piscando: boolean;
};

/** Ciclo de caminhada em 4 quadros: contato, passagem, contato (outra perna), passagem. */
const PASSO = [1, 0, -1, 0];
const SOBE = [0, 1, 0, 1];
const RESPIRACAO_MS = 2200;

/**
 * Quadro a desenhar. `fasePasso` = passos completos + progresso do passo atual
 * (cada passo ocupa dois quadros).
 */
export function quadroMascote(anim: AnimMascote, fasePasso: number, saida: QuadroMascote): QuadroMascote {
  Object.assign(saida, anim.corpo);
  const quadro = Math.floor(fasePasso * 2) % 4;
  saida.passo = PASSO[quadro] * anim.andar;
  saida.sobe = SOBE[quadro] * anim.andar;
  saida.respira = Math.sin((anim.tempo / RESPIRACAO_MS) * Math.PI * 2) * (1 - anim.andar);
  saida.piscando = anim.tempo >= anim.proximaPiscada;
  return saida;
}

export function criarQuadro(): QuadroMascote {
  return { ...CORPO.normal, bracos: 0, passo: 0, sobe: 0, respira: 0, piscando: false };
}
