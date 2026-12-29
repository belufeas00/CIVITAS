import type { DatosAdmin, FilaAdmin, RecursoAdmin, TipoEleccion } from "@civitas/shared";
import { formatearFechaActividad } from "@civitas/shared";
import { ETIQUETA_TIPO_ACTIVIDAD } from "../../components/ListaActividades";

export type Relacionados = { [R in "partidos" | "elecciones" | "cargos" | "temas" | "candidatos"]: FilaAdmin<R>[] };

export interface Opcion {
  valor: string;
  etiqueta: string;
}

interface CampoBase {
  clave: string;
  etiqueta: string;
  ayuda?: string;
  opcional?: boolean;
}

export type Campo = CampoBase &
  (
    | { tipo: "texto"; largoMaximo?: number }
    | { tipo: "largo" | "url" | "fecha" | "hora" | "color" | "si-no" | "renglones" }
    | { tipo: "opcion" | "varias"; opciones: (r: Relacionados, actual: unknown) => Opcion[]; numerico?: boolean }
    | { tipo: "lista"; campos: Campo[]; nuevo: Record<string, unknown>; agregar: string }
  );

export interface ConfigRecurso<R extends RecursoAdmin> {
  etiqueta: string;
  nuevo: string;
  vacio: DatosAdmin[R];
  campos: Campo[];
  titulo: (fila: FilaAdmin<R>, r: Relacionados) => string;
  detalle?: (fila: FilaAdmin<R>, r: Relacionados) => string;
  marca?: (fila: FilaAdmin<R>) => string | null;
}

const TIPOS_ELECCION: Record<TipoEleccion, string> = {
  PRESIDENCIAL: "Presidencial",
  LEGISLATIVA: "Legislativa",
  PROVINCIAL: "Provincial",
  MUNICIPAL: "Municipal",
  OTRA: "Otra",
};
const NIVELES = { A: "A · Oficial o primaria", B: "B · Secundaria especializada", C: "C · Prensa o archivo" };
const VALORES = {
  "-2": "-2 · Muy en contra",
  "-1": "-1 · En contra",
  "0": "0 · Neutral",
  "1": "1 · A favor",
  "2": "2 · Muy a favor",
};

const deMapa = (mapa: Record<string, string>) => (): Opcion[] =>
  Object.entries(mapa).map(([valor, etiqueta]) => ({ valor, etiqueta }));
const valores = (): Opcion[] =>
  (["-2", "-1", "0", "1", "2"] as const).map((valor) => ({ valor, etiqueta: VALORES[valor] }));
const nombrados = (filas: { id: string; nombre: string }[]): Opcion[] =>
  filas.map((f) => ({ valor: f.id, etiqueta: f.nombre }));
const nombreDe = (filas: { id: string; nombre: string }[], id: string | null) =>
  filas.find((f) => f.id === id)?.nombre ?? "—";

const partidos = (r: Relacionados) => nombrados(r.partidos);
const temas = (r: Relacionados) => nombrados(r.temas);
const elecciones = (r: Relacionados) => nombrados(r.elecciones);
const cargos = (r: Relacionados, actual: unknown) => nombrados(r.cargos.filter((c) => c.activo || c.id === actual));

const HOY = new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
const diaMesAnio = (dia: string) => dia.split("-").reverse().join("/");

export const RECURSOS: { [R in RecursoAdmin]: ConfigRecurso<R> } = {
  noticias: {
    etiqueta: "Noticias",
    nuevo: "Nueva noticia",
    vacio: {
      titulo: "",
      resumen: "",
      texto: "",
      imagenUrl: null,
      fuente: null,
      fuenteUrl: null,
      fecha: HOY,
      hasta: null,
      publicada: true,
    },
    titulo: (f) => f.titulo,
    detalle: (f) => `${diaMesAnio(f.fecha)}${f.hasta ? ` al ${diaMesAnio(f.hasta)}` : ""} · ${f.resumen}`,
    marca: (f) => {
      if (!f.publicada) return "Oculta";
      if (f.fecha > HOY) return "Programada";
      return f.hasta && f.hasta < HOY ? "Vencida" : null;
    },
    campos: [
      { clave: "titulo", etiqueta: "Título", tipo: "texto", largoMaximo: 100 },
      {
        clave: "resumen",
        etiqueta: "Resumen",
        tipo: "texto",
        largoMaximo: 200,
        ayuda: "Una frase. Es lo que se lee en la tarjeta del inicio.",
      },
      {
        clave: "texto",
        etiqueta: "Texto completo",
        tipo: "largo",
        ayuda: "Se lee al abrir la tarjeta. Cada renglón es un párrafo.",
      },
      {
        clave: "imagenUrl",
        etiqueta: "Imagen (dirección https://…)",
        tipo: "url",
        opcional: true,
        ayuda: "Usá imágenes propias o de uso libre.",
      },
      { clave: "fuente", etiqueta: "Nombre de la fuente", tipo: "texto", opcional: true },
      {
        clave: "fuenteUrl",
        etiqueta: "Enlace de la fuente (https://…)",
        tipo: "url",
        opcional: true,
        ayuda: "Si la noticia cuenta algo que pasó, agregá de dónde salió.",
      },
      {
        clave: "fecha",
        etiqueta: "Fecha de publicación",
        tipo: "fecha",
        ayuda: "Con un día futuro, aparece recién ese día.",
      },
      {
        clave: "hasta",
        etiqueta: "Mostrar hasta",
        tipo: "fecha",
        opcional: true,
        ayuda: "Después de ese día desaparece sola. Vacío: no vence.",
      },
      {
        clave: "publicada",
        etiqueta: "Publicada",
        tipo: "si-no",
        ayuda: "Si la destildás queda guardada, pero no se ve en el inicio.",
      },
    ],
  },
  partidos: {
    etiqueta: "Partidos",
    nuevo: "Nuevo partido",
    vacio: { nombre: "", siglas: null, colorHex: "#4338ca", logoUrl: null, descripcion: null, bloques: [] },
    titulo: (f) => f.nombre,
    detalle: (f) => f.siglas ?? "",
    campos: [
      { clave: "nombre", etiqueta: "Nombre", tipo: "texto" },
      { clave: "siglas", etiqueta: "Siglas", tipo: "texto", opcional: true },
      { clave: "colorHex", etiqueta: "Color", tipo: "color", opcional: true },
      { clave: "logoUrl", etiqueta: "Logo (dirección de la imagen)", tipo: "url", opcional: true },
      { clave: "descripcion", etiqueta: "Descripción", tipo: "largo", opcional: true },
      {
        clave: "bloques",
        etiqueta: "Bloques en el Congreso",
        tipo: "renglones",
        opcional: true,
        ayuda: "Uno por renglón, escrito como figura en Diputados o el Senado. Con eso se muestran sus legisladores.",
      },
    ],
  },
  candidatos: {
    etiqueta: "Candidatos",
    nuevo: "Nuevo candidato",
    vacio: {
      nombre: "",
      apellido: "",
      partidoId: "",
      biografia: null,
      fotoUrl: null,
      companeroFormula: null,
      companeroFormulaBiografia: null,
      elecciones: [],
    },
    titulo: (f) => `${f.nombre} ${f.apellido}`,
    detalle: (f, r) =>
      [nombreDe(r.partidos, f.partidoId), ...f.elecciones.map((e) => nombreDe(r.elecciones, e.eleccionId))].join(" · "),
    campos: [
      { clave: "nombre", etiqueta: "Nombre", tipo: "texto" },
      { clave: "apellido", etiqueta: "Apellido", tipo: "texto" },
      { clave: "partidoId", etiqueta: "Partido", tipo: "opcion", opciones: partidos },
      { clave: "biografia", etiqueta: "Biografía", tipo: "largo", opcional: true },
      { clave: "fotoUrl", etiqueta: "Foto (dirección de la imagen)", tipo: "url", opcional: true },
      { clave: "companeroFormula", etiqueta: "Compañero/a de fórmula", tipo: "texto", opcional: true },
      { clave: "companeroFormulaBiografia", etiqueta: "Reseña del compañero/a", tipo: "largo", opcional: true },
      {
        clave: "elecciones",
        etiqueta: "Elecciones en las que compite",
        tipo: "lista",
        agregar: "Agregar elección",
        nuevo: { eleccionId: "", cargoId: "", ganador: false },
        campos: [
          { clave: "eleccionId", etiqueta: "Elección", tipo: "opcion", opciones: elecciones },
          { clave: "cargoId", etiqueta: "Cargo", tipo: "opcion", opciones: cargos },
          { clave: "ganador", etiqueta: "Ganó", tipo: "si-no" },
        ],
      },
    ],
  },
  elecciones: {
    etiqueta: "Elecciones",
    nuevo: "Nueva elección",
    vacio: { nombre: "", pais: "Argentina", tipo: "PRESIDENCIAL", fecha: "", activa: true },
    titulo: (f) => f.nombre,
    detalle: (f) => `${TIPOS_ELECCION[f.tipo]} · ${diaMesAnio(f.fecha)}`,
    marca: (f) => (f.activa ? null : "Desactivada"),
    campos: [
      { clave: "nombre", etiqueta: "Nombre", tipo: "texto" },
      { clave: "pais", etiqueta: "País", tipo: "texto" },
      { clave: "tipo", etiqueta: "Tipo", tipo: "opcion", opciones: deMapa(TIPOS_ELECCION) },
      { clave: "fecha", etiqueta: "Fecha", tipo: "fecha" },
      {
        clave: "activa",
        etiqueta: "Activa",
        tipo: "si-no",
        ayuda: "Si la desactivás deja de aparecer en el listado público y no acepta tests nuevos.",
      },
    ],
  },
  cargos: {
    etiqueta: "Cargos",
    nuevo: "Nuevo cargo",
    vacio: { nombre: "", activo: true },
    titulo: (f) => f.nombre,
    marca: (f) => (f.activo ? null : "Desactivado"),
    campos: [
      { clave: "nombre", etiqueta: "Nombre", tipo: "texto" },
      {
        clave: "activo",
        etiqueta: "Activo",
        tipo: "si-no",
        ayuda: "Si lo desactivás no se ofrece para nuevas candidaturas. Las que ya lo usan no cambian.",
      },
    ],
  },
  temas: {
    etiqueta: "Temas",
    nuevo: "Nuevo tema",
    vacio: { nombre: "", descripcion: null },
    titulo: (f) => f.nombre,
    detalle: (f) => f.descripcion ?? "",
    campos: [
      { clave: "nombre", etiqueta: "Nombre", tipo: "texto" },
      { clave: "descripcion", etiqueta: "Descripción", tipo: "largo", opcional: true },
    ],
  },
  propuestas: {
    etiqueta: "Propuestas",
    nuevo: "Nueva propuesta",
    vacio: { titulo: "", partidoId: "", temaIds: [], descripcion: "", fuente: "", archivada: false },
    titulo: (f) => f.titulo,
    detalle: (f, r) => [nombreDe(r.partidos, f.partidoId), ...f.temaIds.map((t) => nombreDe(r.temas, t))].join(" · "),
    marca: (f) => (f.archivada ? "Archivada" : null),
    campos: [
      { clave: "titulo", etiqueta: "Título", tipo: "texto" },
      { clave: "partidoId", etiqueta: "Partido", tipo: "opcion", opciones: partidos },
      { clave: "temaIds", etiqueta: "Temas", tipo: "varias", opciones: temas },
      {
        clave: "descripcion",
        etiqueta: "Descripción",
        tipo: "largo",
        ayuda: "Si cambiás la descripción o la fuente se guarda como versión nueva y se avisa a quienes la siguen.",
      },
      { clave: "fuente", etiqueta: "Fuente (enlace)", tipo: "url" },
      {
        clave: "archivada",
        etiqueta: "Archivada",
        tipo: "si-no",
        ayuda: "Deja de aparecer en los listados y en el comparador, pero conserva su historial.",
      },
    ],
  },
  preguntas: {
    etiqueta: "Preguntas del test",
    nuevo: "Nueva pregunta",
    vacio: {
      texto: "",
      eleccionId: "",
      temaId: "",
      opciones: [
        { texto: "Muy en desacuerdo", valor: -2 },
        { texto: "En desacuerdo", valor: -1 },
        { texto: "Neutral", valor: 0 },
        { texto: "De acuerdo", valor: 1 },
        { texto: "Muy de acuerdo", valor: 2 },
      ],
      posiciones: [],
    },
    titulo: (f) => f.texto,
    detalle: (f, r) =>
      `${nombreDe(r.elecciones, f.eleccionId)} · ${nombreDe(r.temas, f.temaId)} · ${f.posiciones.length} posturas de partidos`,
    campos: [
      { clave: "texto", etiqueta: "Pregunta", tipo: "largo" },
      {
        clave: "eleccionId",
        etiqueta: "Elección",
        tipo: "opcion",
        opciones: (r) => nombrados(r.elecciones.filter((e) => e.tipo === "PRESIDENCIAL")),
      },
      { clave: "temaId", etiqueta: "Tema", tipo: "opcion", opciones: temas },
      {
        clave: "opciones",
        etiqueta: "Opciones de respuesta",
        tipo: "lista",
        agregar: "Agregar opción",
        nuevo: { texto: "", valor: 0 },
        campos: [
          { clave: "texto", etiqueta: "Texto", tipo: "texto" },
          { clave: "valor", etiqueta: "Valor", tipo: "opcion", opciones: valores, numerico: true },
        ],
      },
      {
        clave: "posiciones",
        etiqueta: "Postura de cada partido",
        ayuda:
          "Solo con respaldo en su plataforma. Si no se conoce, dejá el partido afuera: no se inventa una postura.",
        tipo: "lista",
        agregar: "Agregar postura",
        nuevo: { partidoId: "", valor: 0 },
        campos: [
          { clave: "partidoId", etiqueta: "Partido", tipo: "opcion", opciones: partidos },
          { clave: "valor", etiqueta: "Valor", tipo: "opcion", opciones: valores, numerico: true },
        ],
      },
    ],
  },
  eventos: {
    etiqueta: "Eventos",
    nuevo: "Nuevo evento",
    vacio: {
      titulo: "",
      tipo: "DEBATE",
      fecha: "",
      hora: null,
      lugar: null,
      descripcion: null,
      eleccionId: null,
      participantes: [],
      nivelFuente: "A",
      fuenteDescripcion: "",
      fuenteUrl: null,
    },
    titulo: (f) => f.titulo,
    detalle: (f) =>
      `${ETIQUETA_TIPO_ACTIVIDAD[f.tipo]} · ${formatearFechaActividad({
        fecha: f.hora ? `${f.fecha}T${f.hora}:00-03:00` : `${f.fecha}T00:00:00Z`,
        conHora: !!f.hora,
      })}`,
    campos: [
      { clave: "titulo", etiqueta: "Título", tipo: "texto" },
      { clave: "tipo", etiqueta: "Tipo", tipo: "opcion", opciones: deMapa(ETIQUETA_TIPO_ACTIVIDAD) },
      { clave: "fecha", etiqueta: "Fecha", tipo: "fecha" },
      { clave: "hora", etiqueta: "Hora (de Argentina)", tipo: "hora", opcional: true },
      { clave: "lugar", etiqueta: "Lugar", tipo: "texto", opcional: true },
      { clave: "descripcion", etiqueta: "Descripción", tipo: "largo", opcional: true },
      { clave: "eleccionId", etiqueta: "Elección", tipo: "opcion", opciones: elecciones, opcional: true },
      {
        clave: "participantes",
        etiqueta: "Participantes",
        tipo: "lista",
        agregar: "Agregar participante",
        nuevo: { personaNombre: "", rol: null, candidatoId: null },
        campos: [
          { clave: "personaNombre", etiqueta: "Nombre", tipo: "texto" },
          { clave: "rol", etiqueta: "Rol", tipo: "texto", opcional: true },
          {
            clave: "candidatoId",
            etiqueta: "Ficha de candidato",
            tipo: "opcion",
            opcional: true,
            opciones: (r) => r.candidatos.map((c) => ({ valor: c.id, etiqueta: `${c.nombre} ${c.apellido}` })),
          },
        ],
      },
      { clave: "nivelFuente", etiqueta: "Nivel de la fuente", tipo: "opcion", opciones: deMapa(NIVELES) },
      { clave: "fuenteDescripcion", etiqueta: "Fuente", tipo: "texto" },
      { clave: "fuenteUrl", etiqueta: "Enlace de la fuente", tipo: "url", opcional: true },
    ],
  },
};
