import type { ReactNode } from "react";

const PREGOS = ["top-2 left-2", "top-2 right-2", "bottom-2 left-2", "bottom-2 right-2"] as const;

type PlacaProps = {
  children: ReactNode;
  /** Pendurada por cordas e balançando como pêndulo. */
  pendurada?: boolean;
  className?: string;
};

/** Placa de madeira com pregos (títulos, nomes de ponto, avisos). */
export function Placa({ children, pendurada = false, className = "" }: PlacaProps) {
  return (
    <div className={`relative ${pendurada ? "anim-pendulo pt-10" : ""} ${className}`}>
      {pendurada && (
        <svg
          aria-hidden
          viewBox="0 0 200 40"
          preserveAspectRatio="none"
          className="absolute inset-x-[12%] top-0 h-11 w-[76%]"
        >
          <path d="M8 0 L20 40 M192 0 L180 40" stroke="#5a3a20" strokeWidth="5" strokeLinecap="round" />
        </svg>
      )}
      <div className="madeira relative rounded-[1.4rem] px-6 py-3 text-center">
        {PREGOS.map((pos) => (
          <span
            key={pos}
            aria-hidden
            className={`absolute ${pos} size-2.5 rounded-full bg-[#5a3a20] shadow-[inset_1px_1px_0_rgb(255_230_190/0.5)]`}
          />
        ))}
        {children}
      </div>
    </div>
  );
}
