import { useQuery } from "@tanstack/react-query";
import { AvisoSugerencia } from "../components/AvisoSugerencia";
import { Cronologia } from "../components/Cronologia";
import { PortadaInicio } from "../components/PortadaInicio";
import { apiClient } from "../lib/apiClient";

export function InicioPage() {
  const { data: elecciones } = useQuery({ queryKey: ["elecciones"], queryFn: () => apiClient.listarElecciones() });
  const { data: portada } = useQuery({
    queryKey: ["portada"],
    queryFn: () => apiClient.obtenerPortada(),
    throwOnError: false,
  });

  return (
    <div className="inicio">
      <div className="portada-ilustrada">
        <p>Información clara para votar con fundamentos</p>
      </div>
      {portada && <PortadaInicio portada={portada} />}
      <h2 className="inicio__titulo">Elecciones argentinas</h2>
      <Cronologia elecciones={elecciones} portada={portada} />
      {portada && <AvisoSugerencia sugerencias={portada.sugerencias} elecciones={elecciones} />}
    </div>
  );
}
