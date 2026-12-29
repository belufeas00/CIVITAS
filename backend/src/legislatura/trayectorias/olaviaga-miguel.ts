import { TrayectoriaEntradaSeed } from "./tipos";

const DNI = 6609527;
const NOMBRE = "OLAVIAGA, MIGUEL ÁNGEL";

export const TRAYECTORIA_OLAVIAGA: TrayectoriaEntradaSeed[] = [
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 1,
    periodoTexto: "desde los 21 años (sin fecha exacta)",
    fechaInicio: null,
    fechaFin: null,
    cargo: "Dirigente del Centro de Empleados de Comercio de Villa María, Córdoba",
    partido: null,
    comoLlego:
      "Electo dentro del gremio; llega a secretario general a nivel local y provincial, y secretario adjunto de la Confederación Nacional de Empleados de Comercio.",
    nivelFuente: "B",
    fuenteDescripcion: "Búsqueda de trayectoria sindical y política",
    fuenteUrl: null,
    nota: "No se encontró una fuente A o B específica con fecha exacta de este inicio; se documenta el hecho sin precisión de año por no forzar un dato no verificado.",
  },
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 2,
    periodoTexto: "1987–1991",
    fechaInicio: null,
    fechaFin: null,
    cargo: "Diputado Provincial de Córdoba",
    partido: "Unión Cívica Radical",
    comoLlego: "Electo, cuatro años después del retorno de la democracia.",
    nivelFuente: "B",
    fuenteDescripcion:
      "Legislatura de la Provincia de Córdoba, histórico de legisladores (registro oficial, no verificado línea por línea en esta pasada)",
    fuenteUrl: "https://legislaturacba.gob.ar/historico-de-legisladores-de-la-provincia-de-cordoba/",
    nota: null,
  },
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 3,
    periodoTexto: "desde 1999",
    fechaInicio: null,
    fechaFin: null,
    cargo: "Senador Provincial de Córdoba",
    partido: "Unión Cívica Radical",
    comoLlego: "Electo.",
    nivelFuente: "B",
    fuenteDescripcion:
      "Legislatura de la Provincia de Córdoba, histórico de legisladores (registro oficial, no verificado línea por línea en esta pasada)",
    fuenteUrl: "https://legislaturacba.gob.ar/historico-de-legisladores-de-la-provincia-de-cordoba/",
    nota: null,
  },
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 4,
    periodoTexto: "2015",
    fechaInicio: null,
    fechaFin: null,
    cargo: "Candidato a Vicepresidente, elección general",
    partido: "Progresistas (fórmula con Margarita Stolbizer)",
    comoLlego: "No gana; queda fuera del balotaje.",
    nivelFuente: "A",
    fuenteDescripcion:
      "Cámara Nacional Electoral (electoral.gob.ar), Candidaturas 2015 — ya cargada en nuestra base (Candidatura)",
    fuenteUrl: "https://www.electoral.gob.ar/nuevo/paginas/datos/Candidaturas.zip",
    nota: null,
  },
];
