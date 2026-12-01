import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLocation, useOutlet } from "react-router";
import { CortinaFolhas } from "../components/cena/CortinaFolhas";
import { Narrador } from "../components/cena/Narrador";

/** Congela o conteúdo da rota para a animação de saída mostrar a tela antiga. */
function OutletCongelado() {
  const outlet = useOutlet();
  const [congelado] = useState(outlet);
  return congelado;
}

/** Raiz do app: ventania de folhas entre telas, troca suave e o balão do narrador. */
export function RootLayout() {
  const { pathname } = useLocation();
  // conta as trocas de tela (ajuste durante o render): cada troca solta uma cortina nova
  const [anterior, setAnterior] = useState(pathname);
  const [onda, setOnda] = useState(0);
  if (pathname !== anterior) {
    setAnterior(pathname);
    setOnda(onda + 1);
  }

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pathname}
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="min-h-dvh"
        >
          <OutletCongelado />
        </motion.div>
      </AnimatePresence>
      {onda > 0 && <CortinaFolhas key={onda} />}
      <Narrador />
    </>
  );
}
