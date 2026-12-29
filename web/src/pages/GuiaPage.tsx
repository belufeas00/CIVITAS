import { buscarFicha } from "@civitas/shared";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { PaginaNoEncontrada } from "../components/ErrorPagina";
import { GuiaContenido } from "../components/GuiaContenido";
import { H1 } from "../components/H1";
import { apiClient } from "../lib/apiClient";

export function GuiaPage() {
  const { id } = useParams<{ id: string }>();
  const { data: portada } = useQuery({ queryKey: ["portada"], queryFn: () => apiClient.obtenerPortada() });
  if (!portada) return <p className="pagina-cargando">Cargando…</p>;
  const ficha = buscarFicha(portada, id);
  if (!ficha) return <PaginaNoEncontrada />;

  return (
    <article className="guia">
      <p>
        <Link to="/">← Inicio</Link>
      </p>
      <GuiaContenido ficha={ficha} titulo={<H1>{ficha.titulo}</H1>} subtitulo="h2" />
    </article>
  );
}
