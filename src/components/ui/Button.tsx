import { motion, type HTMLMotionProps } from "motion/react";
import { sfx } from "../../lib/sfx";

type Variante = "primario" | "secundario" | "fantasma" | "madeira";

type ButtonProps = HTMLMotionProps<"button"> & {
  variante?: Variante;
};

const estilos: Record<Variante, string> = {
  primario: "botao-cartoon bg-folha-500 text-creme-50 [text-shadow:0_2px_0_rgb(31_42_34/0.45)]",
  secundario: "botao-cartoon bg-creme-50 text-mata-900",
  fantasma: "bg-transparent text-current underline-offset-4 hover:underline",
  madeira: "madeira active:translate-y-1",
};

/** Botão grande e "gordinho", com alvo de toque ≥ 56 px. */
export function Button({ variante = "primario", className = "", type = "button", onPointerDown, ...props }: ButtonProps) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: 0.96 }}
      onPointerDown={(e) => {
        sfx("toque");
        onPointerDown?.(e);
      }}
      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-flex min-h-toque min-w-toque items-center justify-center gap-2 rounded-botao px-6 font-titulo text-botao font-semibold ${estilos[variante]} ${className}`}
      {...props}
    />
  );
}
