import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import { RouterProvider } from "react-router";
import "./index.css";
import { carregarArte } from "./game/arte";
import { router } from "./router";
import { SessaoProvider } from "./store/SessaoProvider";

// Sprites do mapa já vão carregando enquanto o jogador passa pelas telas de entrada.
void carregarArte();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SessaoProvider>
      <MotionConfig reducedMotion="user">
        <RouterProvider router={router} />
      </MotionConfig>
    </SessaoProvider>
  </StrictMode>,
);
