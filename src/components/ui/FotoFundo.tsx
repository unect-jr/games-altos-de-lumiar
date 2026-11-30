import { useState } from "react";

type FotoFundoProps = { src: string | null; alt: string; prioridade?: boolean };

/** Foto que cobre o contêiner; se faltar ou falhar, some e fica o fundo de quem usa. */
export function FotoFundo({ src, alt, prioridade = false }: FotoFundoProps) {
  const [falhou, setFalhou] = useState(false);
  if (!src || falhou) return null;
  return (
    <img
      src={src}
      alt={alt}
      fetchPriority={prioridade ? "high" : undefined}
      onError={() => setFalhou(true)}
      className="absolute inset-0 size-full object-cover"
    />
  );
}
