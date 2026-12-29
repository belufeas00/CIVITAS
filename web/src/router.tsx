import type { ReactNode } from "react";
import { Navigate, createBrowserRouter } from "react-router-dom";
import { ErrorPagina, PaginaNoEncontrada } from "./components/ErrorPagina";
import { Layout } from "./components/Layout";
import { ProtectedRoute } from "./features/auth/ProtectedRoute";
import { AfinidadPage } from "./pages/AfinidadPage";
import { CandidatoDetailPage } from "./pages/CandidatoDetailPage";
import { ComparadorPage } from "./pages/ComparadorPage";
import { CompletarPerfilPage } from "./pages/CompletarPerfilPage";
import { EleccionDetailPage } from "./pages/EleccionDetailPage";
import { BuscarPage } from "./pages/BuscarPage";
import { EleccionesPage, TestDeAfinidadPage } from "./pages/EleccionesPage";
import { GuiaPage } from "./pages/GuiaPage";
import { InicioPage } from "./pages/InicioPage";
import { LeyPage, ProyectoPage } from "./pages/LeyPage";
import { HemicicloPage } from "./pages/HemicicloPage";
import { PoderLegislativoPage } from "./pages/PoderLegislativoPage";
import { AdminPage } from "./pages/AdminPage";
import { NotificacionesPage } from "./pages/NotificacionesPage";
import { EstadoPage, OrganismoDetailPage } from "./pages/EstadoPage";
import { AgendaPage } from "./pages/AgendaPage";
import { EventoDetailPage } from "./pages/EventoDetailPage";
import { LegisladorDetailPage } from "./pages/LegisladorDetailPage";
import { LoginPage } from "./pages/LoginPage";
import { MisFavoritosPage } from "./pages/MisFavoritosPage";
import { PartidosPage } from "./pages/PartidosPage";
import { TemasPage } from "./pages/TemasPage";
import { PartidoDetailPage } from "./pages/PartidoDetailPage";
import { PersonaPage } from "./pages/PersonaPage";
import { PoliticosPage } from "./pages/PoliticosPage";
import { PerfilPage } from "./pages/PerfilPage";
import { ReclamosPage } from "./pages/ReclamosPage";
import { TransparenciaPage } from "./pages/TransparenciaPage";
import { RecuperarPage } from "./pages/RecuperarPage";
import { RegisterPage } from "./pages/RegisterPage";
import { VerificarEmailPage } from "./pages/VerificarEmailPage";
import { VotacionDetailPage } from "./pages/VotacionDetailPage";
import { useAppSelector } from "./store/hooks";

function ProtectedRouteParaCompletarPerfil({ children }: { children: ReactNode }) {
  const status = useAppSelector((s) => s.auth.status);
  if (status === "cargando") return <p className="pagina-cargando">Cargando…</p>;
  if (status === "anonimo") return <Navigate to="/login" replace />;
  if (status === "sin-verificar") return <Navigate to="/verificar-email" replace />;
  return <>{children}</>;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        errorElement: <ErrorPagina />,
        children: [
          { index: true, element: <InicioPage /> },
          { path: "buscar", element: <BuscarPage /> },
          { path: "guia/:id", element: <GuiaPage /> },
          { path: "elecciones", element: <EleccionesPage /> },
          { path: "test-de-afinidad", element: <TestDeAfinidadPage /> },
          { path: "login", element: <LoginPage /> },
          { path: "registro", element: <RegisterPage /> },
          { path: "recuperar", element: <RecuperarPage /> },
          { path: "verificar-email", element: <VerificarEmailPage /> },
          {
            path: "perfil",
            element: (
              <ProtectedRoute>
                <PerfilPage />
              </ProtectedRoute>
            ),
          },
          {
            path: "completar-perfil",
            element: (
              <ProtectedRouteParaCompletarPerfil>
                <CompletarPerfilPage />
              </ProtectedRouteParaCompletarPerfil>
            ),
          },
          { path: "elecciones/:id", element: <EleccionDetailPage /> },
          {
            path: "elecciones/:id/afinidad",
            element: (
              <ProtectedRoute>
                <AfinidadPage />
              </ProtectedRoute>
            ),
          },
          { path: "elecciones/:id/comparador", element: <ComparadorPage /> },
          {
            path: "favoritos",
            element: (
              <ProtectedRoute>
                <MisFavoritosPage />
              </ProtectedRoute>
            ),
          },
          { path: "partidos/:id", element: <PartidoDetailPage /> },
          { path: "candidatos/:id", element: <CandidatoDetailPage /> },
          { path: "transparencia", element: <TransparenciaPage /> },
          { path: "reclamos", element: <ReclamosPage /> },
          { path: "politicos", element: <PoliticosPage /> },
          { path: "politicos/:id", element: <PersonaPage /> },
          { path: "hemiciclo", element: <HemicicloPage /> },
          { path: "legislativo", element: <PoderLegislativoPage /> },
          { path: "legislativo/leyes/:id", element: <LeyPage /> },
          { path: "legislativo/proyectos/:id", element: <ProyectoPage /> },
          { path: "estado", element: <EstadoPage /> },
          { path: "estado/organismos/:id", element: <OrganismoDetailPage /> },
          { path: "agenda", element: <AgendaPage /> },
          { path: "agenda/:id", element: <EventoDetailPage /> },
          {
            path: "notificaciones",
            element: (
              <ProtectedRoute>
                <NotificacionesPage />
              </ProtectedRoute>
            ),
          },
          {
            path: "admin",
            element: (
              <ProtectedRoute>
                <AdminPage />
              </ProtectedRoute>
            ),
          },
          { path: "legislatura/legisladores/:id", element: <LegisladorDetailPage /> },
          { path: "legislatura/votaciones/:camara/:actaId", element: <VotacionDetailPage /> },
          { path: "temas", element: <TemasPage /> },
          { path: "partidos", element: <PartidosPage /> },
          { path: "*", element: <PaginaNoEncontrada /> },
        ],
      },
    ],
  },
]);
