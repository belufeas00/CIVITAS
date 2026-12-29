import { TrayectoriaEntradaSeed } from "./tipos";

const DNI = 20694217;
const NOMBRE = "HOTTON, CYNTHIA LILIANA";

export const TRAYECTORIA_HOTTON: TrayectoriaEntradaSeed[] = [
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 1,
    periodoTexto: "10 dic 2007",
    fechaInicio: "2007-12-10",
    fechaFin: null,
    cargo: "Asume como Diputada Nacional por PRO",
    partido: "Propuesta Republicana (PRO)",
    comoLlego: "Entra en política de la mano de Ricardo López Murphy; electa.",
    nivelFuente: "B",
    fuenteDescripcion: "Búsqueda agregada de biografías/prensa",
    fuenteUrl: "https://es.wikipedia.org/wiki/Cynthia_Hotton",
    nota: "Ejerce cinco años en el cargo según la fuente consultada — el año de cese exacto no está precisado.",
  },
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 2,
    periodoTexto: "2009",
    fechaInicio: null,
    fechaFin: null,
    cargo: 'Funda el partido "Valores para mi País"',
    partido: "Valores para mi País",
    comoLlego: "Fundadora, ya como diputada en ejercicio.",
    nivelFuente: "B",
    fuenteDescripcion: "Búsqueda agregada de biografías/prensa",
    fuenteUrl: "https://es.wikipedia.org/wiki/Cynthia_Hotton",
    nota: null,
  },
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 3,
    periodoTexto: "2019",
    fechaInicio: null,
    fechaFin: null,
    cargo: "Candidata a Vicepresidenta, elección general",
    partido: "Frente NOS (fórmula con Juan José Gómez Centurión)",
    comoLlego: "5° puesto, sin acceso al balotaje.",
    nivelFuente: "A",
    fuenteDescripcion:
      "Cámara Nacional Electoral (electoral.gob.ar), Candidaturas 2019 — ya cargada en nuestra base (Candidatura)",
    fuenteUrl: "https://www.electoral.gob.ar/nuevo/paginas/datos/Candidaturas.zip",
    nota: null,
  },
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 4,
    periodoTexto: "2021",
    fechaInicio: null,
    fechaFin: null,
    cargo: "Candidata a Diputada Nacional por la Provincia de Buenos Aires",
    partido: "Alianza + Valores",
    comoLlego: "Encabeza la lista de titulares.",
    nivelFuente: "A",
    fuenteDescripcion:
      "Cámara Nacional Electoral (electoral.gob.ar), Candidaturas 2021 — ya cargada en nuestra base (Candidatura)",
    fuenteUrl: "https://www.electoral.gob.ar/nuevo/paginas/datos/Candidaturas.zip",
    nota: "No hay confirmación en nuestra base de si resultó electa (no queda vinculada a un Legislador) — sin dato de resultado, no se puede afirmar con la misma fuente A.",
  },
];
