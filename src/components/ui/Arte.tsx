// Ilustrações cartoon nossas (public/arte/ui), provisórias até chegar a arte do cliente.
export type NomeArte =
  | "passeio"
  | "album"
  | "ranking"
  | "silhueta"
  | "canto"
  | "binoculo"
  | "crianca"
  | "adulto"
  | "medalha"
  | "ideia"
  | "mascote";

type ArteProps = { nome: NomeArte; className?: string };

/** Ilustração decorativa (alt vazio: quem usa já tem o texto ao lado). */
export function Arte({ nome, className = "" }: ArteProps) {
  return (
    <img
      src={`/arte/ui/${nome}.svg`}
      alt=""
      aria-hidden
      draggable={false}
      className={`pointer-events-none object-contain select-none ${className}`}
    />
  );
}
