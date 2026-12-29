import { TrayectoriaEntradaSeed } from "./tipos";

const DNI = 11112270;
const NOMBRE = "NEGRE, LILIANA TERESITA";

export const TRAYECTORIA_NEGRE: TrayectoriaEntradaSeed[] = [
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 1,
    periodoTexto: "1996–1998",
    fechaInicio: null,
    fechaFin: null,
    cargo: "Fiscal de Estado de la Provincia de San Luis",
    partido: "Partido Justicialista",
    comoLlego: "Designada, durante los gobiernos de Adolfo Rodríguez Saá.",
    nivelFuente: "B",
    fuenteDescripcion: "Búsqueda de trayectoria profesional",
    fuenteUrl: null,
    nota: "Cargo provincial anterior a la política nacional; no se encontró una fuente A o B específica de San Luis para el nombramiento, solo referencias biográficas que coinciden en el dato.",
  },
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 2,
    periodoTexto: "mar 2001 – dic 2017",
    fechaInicio: "2001-03-01",
    fechaFin: "2017-11-29",
    cargo: "Senadora Nacional por la Provincia de San Luis",
    partido: 'Partido Justicialista / Frente Nacional y Popular (bloque "Compromiso Federal")',
    comoLlego:
      "Asume en marzo de 2001 completando el mandato vacante de Alberto Rodríguez Saá (que deja la banca al asumir como gobernador de San Luis); electa con mandato propio a fines de 2001, reelecta en 2005. Sus votos quedan cargados en nuestra base de forma ininterrumpida desde el 03/02/2005 hasta el 29/11/2017 (fin de mandato).",
    nivelFuente: "A",
    fuenteDescripcion:
      "Senado Argentino, actas de votación — ya cargadas en nuestra base (Legislador/Votacion); completado con Chequeado para el inicio del mandato (2001)",
    fuenteUrl: "https://www.senado.gob.ar/parlamentario/comisiones/",
    nota: "No se presentó a la reelección en 2017 (deja la banca tras 16 años, coincidiendo con la renovación de la delegación de San Luis en esa elección).",
  },
  {
    dni: DNI,
    nombreCompleto: NOMBRE,
    orden: 3,
    periodoTexto: "2015",
    fechaInicio: null,
    fechaFin: null,
    cargo: "Candidata a Vicepresidenta, elección general",
    partido: "Alianza Compromiso Federal (fórmula con Adolfo Rodríguez Saá)",
    comoLlego: "No gana; queda fuera del balotaje.",
    nivelFuente: "A",
    fuenteDescripcion:
      "Cámara Nacional Electoral (electoral.gob.ar), Candidaturas 2015 — ya cargada en nuestra base (Candidatura)",
    fuenteUrl: "https://www.electoral.gob.ar/nuevo/paginas/datos/Candidaturas.zip",
    nota: null,
  },
];
