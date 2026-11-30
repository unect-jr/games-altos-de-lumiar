import { createBrowserRouter, Navigate } from "react-router";
import { RootLayout } from "./layouts/RootLayout";
import { Album } from "./pages/Album";
import { Canto } from "./pages/Canto";
import { Creditos } from "./pages/Creditos";
import { Inicio } from "./pages/Inicio";
import { Menu } from "./pages/Menu";
import { Passeio } from "./pages/Passeio";
import { Perfil } from "./pages/Perfil";
import { Ranking } from "./pages/Ranking";
import { Silhueta } from "./pages/Silhueta";
import { Sites } from "./pages/Sites";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <Inicio /> },
      { path: "sites", element: <Sites /> },
      { path: "perfil", element: <Perfil /> },
      { path: "menu", element: <Menu /> },
      { path: "ranking", element: <Ranking /> },
      { path: "silhueta", element: <Silhueta /> },
      { path: "canto", element: <Canto /> },
      { path: "passeio", element: <Passeio /> },
      { path: "album", element: <Album /> },
      { path: "creditos", element: <Creditos /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
]);
