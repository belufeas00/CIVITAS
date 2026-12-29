import { rangoDeEdad, type SeccionVisita } from "@civitas/shared";
import { router } from "../router";
import { store } from "../store/store";
import { apiClient } from "./apiClient";

const SECCIONES: [RegExp, SeccionVisita][] = [
  [/^\/$/, "inicio"],
  [/^\/elecciones\/[^/]+\/afinidad/, "afinidad"],
  [/^\/elecciones\/[^/]+\/comparador/, "comparador"],
  [/^\/elecciones/, "elecciones"],
  [/^\/guia/, "inicio"],
  [/^\/buscar/, "politicos"],
  [/^\/candidatos\//, "candidatos"],
  [/^\/partidos/, "partidos"],
  [/^\/temas/, "temas"],
  [/^\/hemiciclo/, "composicion"],
  [/^\/legislativo/, "leyes"],
  [/^\/legislatura\/legisladores\//, "legisladores"],
  [/^\/legislatura\/votaciones\//, "votaciones"],
  [/^\/politicos/, "politicos"],
  [/^\/transparencia/, "transparencia"],
  [/^\/reclamos/, "reclamos"],
  [/^\/estado/, "estado"],
  [/^\/agenda/, "agenda"],
  [/^\/favoritos/, "favoritos"],
  [/^\/notificaciones/, "notificaciones"],
  [/^\/(login|registro|recuperar|perfil|completar-perfil|verificar-email)/, "cuenta"],
];

function sesionResuelta(): Promise<void> {
  if (store.getState().auth.status !== "cargando") return Promise.resolve();
  return new Promise((listo) => {
    const dejar = store.subscribe(() => {
      if (store.getState().auth.status === "cargando") return;
      dejar();
      listo();
    });
  });
}

async function contar(ruta: string) {
  const seccion = SECCIONES.find(([patron]) => patron.test(ruta))?.[1];
  if (!seccion) return;
  await sesionResuelta();
  const anio = store.getState().auth.perfil?.anioNacimiento;
  await apiClient
    .registrarVisita({ seccion, plataforma: "WEB", rangoEdad: anio ? rangoDeEdad(anio) : undefined })
    .catch(() => {});
}

export function contarVisitas() {
  let anterior = router.state.location.pathname;
  void contar(anterior);
  router.subscribe(({ location }) => {
    if (location.pathname === anterior) return;
    anterior = location.pathname;
    void contar(anterior);
  });
}
