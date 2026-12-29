import { TrayectoriaEntradaSeed } from "./tipos";

const DNI = 6052790;
const NOMBRE = "VERNET, JOSÉ MARÍA";

export const TRAYECTORIA_VERNET: TrayectoriaEntradaSeed[] = [
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 1,
    periodoTexto: "1983–1987",
    fechaInicio: null,
    fechaFin: null,
    cargo: "Gobernador de la Provincia de Santa Fe",
    partido: "Partido Justicialista",
    comoLlego: "Electo; primer gobernador de Santa Fe tras el retorno de la democracia.",
    nivelFuente: "B",
    fuenteDescripcion: "Búsqueda de trayectoria política",
    fuenteUrl: null,
    nota: 'Le tocó gestionar el intento golpista "carapintada" de Semana Santa de 1987 desde la gobernación.',
  },
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 2,
    periodoTexto: "2011",
    fechaInicio: null,
    fechaFin: null,
    cargo: "Candidato a Vicepresidente, elección general",
    partido: "Alianza Compromiso Federal (fórmula con Alberto Rodríguez Saá)",
    comoLlego:
      "No gana; queda fuera del balotaje. Aceptó la candidatura, según sus propias declaraciones, más por amistad con Rodríguez Saá que por planificación política propia.",
    nivelFuente: "A",
    fuenteDescripcion:
      "Cámara Nacional Electoral (electoral.gob.ar), Candidaturas 2011 — ya cargada en nuestra base (Candidatura)",
    fuenteUrl: "https://www.electoral.gob.ar/nuevo/paginas/datos/Candidaturas.zip",
    nota: "No se encontró en ninguna fuente A o B disponible una actividad política significativa entre el fin de su gobernación (1987) y esta candidatura (2011) — 24 años sin cargo, no es un hueco de nuestras fuentes sino de su propia carrera.",
  },
];
