const CONTORNO = "#1b3324";

type AveCartoonProps = {
  /** Batendo as asas (voando) ou pousada. */
  voando: boolean;
  /** Olhando para a esquerda (o desenho olha para a direita). */
  virada?: boolean;
  className?: string;
};

/**
 * Passarinho genérico desenhado em SVG para as cenas (abertura, transições).
 * Não representa nenhuma espécie: é o personagem provisório até chegar a arte do cliente.
 */
export function AveCartoon({ voando, virada = false, className = "" }: AveCartoonProps) {
  return (
    <svg
      viewBox="0 0 120 100"
      className={`overflow-visible ${className}`}
      style={{ transform: virada ? "scaleX(-1)" : undefined }}
      aria-hidden
    >
      <g className={voando ? undefined : "anim-respirar"}>
        {/* Asa de trás (só aparece voando) */}
        {voando && (
          <path
            className="anim-asas"
            style={{ animationDelay: "-0.09s" }}
            d="M58 46 C 44 18, 24 8, 10 12 C 26 26, 36 40, 50 54 Z"
            fill="#1f6f8b"
            stroke={CONTORNO}
            strokeWidth="4"
            strokeLinejoin="round"
          />
        )}
        {/* Cauda */}
        <path d="M30 60 L4 70 L12 56 L2 48 L34 52 Z" fill="#1f5f80" stroke={CONTORNO} strokeWidth="4" strokeLinejoin="round" />
        {/* Corpo */}
        <ellipse cx="60" cy="56" rx="32" ry="24" fill="#2a93b8" stroke={CONTORNO} strokeWidth="4.5" />
        {/* Peito */}
        <path d="M66 74 C 86 72, 92 58, 88 48 C 80 60, 70 66, 58 70 Z" fill="#f2c718" />
        {/* Cabeça */}
        <circle cx="86" cy="40" r="19" fill="#2a93b8" stroke={CONTORNO} strokeWidth="4.5" />
        {/* Bico */}
        <path d="M102 38 L118 44 L102 48 Z" fill="#e07a2e" stroke={CONTORNO} strokeWidth="3.5" strokeLinejoin="round" />
        {/* Olho */}
        <circle cx="92" cy="36" r="6" fill="#fdf8ec" stroke={CONTORNO} strokeWidth="2.5" />
        <circle cx="94" cy="36" r="3" fill={CONTORNO} />
        <circle cx="95" cy="34.5" r="1" fill="#fff" />
        <circle cx="84" cy="48" r="4" fill="#ff9a8a" opacity="0.7" />
        {/* Asa da frente */}
        <path
          className={voando ? "anim-asas" : undefined}
          d={voando ? "M62 48 C 54 14, 36 0, 20 2 C 32 20, 40 38, 52 58 Z" : "M44 50 C 52 40, 70 42, 76 54 C 66 66, 50 66, 44 50 Z"}
          fill="#3aa6cc"
          stroke={CONTORNO}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* Pés */}
        {!voando && <path d="M56 79 L54 90 M66 79 L68 90" stroke={CONTORNO} strokeWidth="4" strokeLinecap="round" />}
      </g>
    </svg>
  );
}
