import type { FechaPortada, FichaPortada, Novedad, Sugerencia } from "@civitas/shared";

export const REVISADO = "2026-12-27";

const CODIGO_ELECTORAL = {
  texto: "Código Electoral Nacional",
  organismo: "Argentina.gob.ar",
  url: "https://www.argentina.gob.ar/normativa/nacional/ley-19945-19442/actualizacion",
};
const REFORMA_ELECTORAL = {
  texto: "Se aprobó la reforma electoral",
  organismo: "Cámara de Diputados",
  url: "https://www.hcdn.gob.ar/prensa/noticia/DIPUTADOS-CONVIRTIO-EN-LEY-LA-REFORMA-ELECTORAL-INTEGRAL-Y-APROBO-LA-LEY-DE-DEFENSA-DE-LA-SOBERANIA-NACIONAL/",
};
const EXPEDIENTE_REFORMA = {
  texto: "Recorrido de la ley 27.843",
  organismo: "Senado de la Nación",
  url: "https://www.senado.gob.ar/parlamentario/comisiones/verExp/102.26/PE/PL",
};
const PADRON = {
  texto: "Consultá dónde votás",
  organismo: "Justicia Nacional Electoral",
  url: "https://www.padron.gob.ar/",
};

const PROVINCIALES: FechaPortada[] = [
  {
    fecha: "2027-02-14",
    texto: "Neuquén",
    fuente: {
      texto: "Padrón provincial",
      organismo: "Poder Judicial de Neuquén",
      url: "https://padron.jusneuquen.gov.ar/",
    },
  },
  {
    fecha: "2027-03-21",
    texto: "Chubut",
    fuente: {
      texto: "Cronograma electoral",
      organismo: "Tribunal Electoral de Chubut",
      url: "https://electoralchubut.gob.ar/wp-content/uploads/2026/11/Cronograma-electoral-2027.pdf",
    },
  },
  {
    fecha: "2027-04-18",
    texto: "Santa Fe (primarias)",
    fuente: {
      texto: "Convocatoria",
      organismo: "Tribunal Electoral de Santa Fe",
      url: "https://www.santafe.gob.ar/ms/tribunalelectoral/convocatoria-a-elecciones-p-a-s-o-y-generales-2027/",
    },
  },
  {
    fecha: "2027-05-09",
    texto: "Tucumán",
    fuente: {
      texto: "Elecciones generales 2027",
      organismo: "Junta Electoral de Tucumán",
      url: "https://electoraltucuman.gob.ar/elecciones-generales-2027/",
    },
  },
  {
    fecha: "2027-05-16",
    texto: "Salta",
    fuente: {
      texto: "Convocatoria",
      organismo: "Gobierno de Salta",
      url: "https://www.salta.gob.ar/prensa/noticias/el-ejecutivo-convoco-para-el-16-de-mayo-de-2027-las-elecciones-provinciales-y-municipales-111124",
    },
  },
  {
    fecha: "2027-06-13",
    texto: "Santa Fe (generales)",
    fuente: {
      texto: "Convocatoria",
      organismo: "Tribunal Electoral de Santa Fe",
      url: "https://www.santafe.gob.ar/ms/tribunalelectoral/convocatoria-a-elecciones-p-a-s-o-y-generales-2027/",
    },
  },
];

export const NOVEDADES: Novedad[] = [
  {
    id: "eleccion-nacional",
    icono: "votar",
    etiqueta: "Próxima elección nacional",
    titulo: "Elección presidencial 2027",
    fecha: "2027-10-24",
    resumen: "Se elige presidente y vice, y se renueva parte del Congreso.",
    detalle: [
      "Además de presidente y vicepresidente, se renueva la mitad de Diputados y un tercio del Senado.",
      "La ley fija la fecha: el cuarto domingo de octubre. El Gobierno todavía tiene que hacer la convocatoria formal.",
      "En 2027 no hay primarias nacionales (PASO): el Congreso las suspendió el 16 de diciembre de 2026.",
      "Gana en primera vuelta quien supera el 45 % de los votos, o llega al 40 % con más de 10 puntos de ventaja. Si nadie lo logra, hay balotaje dentro de los 30 días.",
    ],
    fechas: [],
    oficiales: [CODIGO_ELECTORAL, REFORMA_ELECTORAL, PADRON],
    internos: [
      { texto: "Ver la última presidencial", destino: { pagina: "eleccion", anio: 2023 } },
      { texto: "Conocer los partidos", destino: { pagina: "partidos" } },
      { texto: "Ver propuestas por tema", destino: { pagina: "temas" } },
    ],
  },
  {
    id: "debate-presidencial",
    icono: "debate",
    etiqueta: "Debate presidencial",
    titulo: "Solo es obligatorio si hay balotaje",
    fecha: null,
    resumen: "Todavía no hay fecha. Depende de que haya segunda vuelta.",
    detalle: [
      "Hasta 2023 eran obligatorios los debates antes de la elección general y también antes del balotaje.",
      "La ley 27.843, aprobada el 16 de diciembre de 2026, dejó como obligatorio solo el del balotaje, entre las dos fórmulas que compiten.",
      "Lo organiza la Cámara Nacional Electoral. Cuando publique una fecha, la vas a ver acá.",
    ],
    fechas: [],
    oficiales: [
      {
        texto: "Sitio oficial de los debates",
        organismo: "Cámara Nacional Electoral",
        url: "https://debate.electoral.gob.ar",
      },
      REFORMA_ELECTORAL,
      EXPEDIENTE_REFORMA,
    ],
    internos: [
      { texto: "Comparar candidatos de 2023", destino: { pagina: "eleccion", anio: 2023 } },
      { texto: "Ver propuestas por tema", destino: { pagina: "temas" } },
    ],
  },
  {
    id: "elecciones-provinciales",
    icono: "ubicacion",
    etiqueta: "Elecciones provinciales",
    titulo: "Próxima elección provincial",
    fecha: null,
    resumen: "Varias provincias votan antes que el país.",
    detalle: [
      "Cada provincia elige sus autoridades y pone su propia fecha. Estas son las que confirmamos en una página oficial; puede haber otras.",
    ],
    fechas: PROVINCIALES,
    oficiales: [],
    internos: [{ texto: "Ver gobiernos y organismos", destino: { pagina: "estado" } }],
  },
];

export const CONGRESO_SIN_SESION: Novedad = {
  id: "congreso",
  icono: "leyes",
  etiqueta: "Próxima votación en el Congreso",
  titulo: "Sin sesión confirmada",
  fecha: null,
  resumen: "No tenemos ninguna sesión con fecha publicada.",
  detalle: [
    "Diputados y el Senado suelen anunciar cada sesión pocos días antes, junto con los proyectos que se van a votar.",
    "Las sesiones ordinarias van del 1 de marzo al 30 de noviembre. Fuera de esas fechas, el Congreso solo se reúne si lo convoca el Gobierno o si se prorrogan las sesiones.",
  ],
  fechas: [],
  oficiales: [
    { texto: "Sesiones de Diputados", organismo: "Cámara de Diputados", url: "https://www.hcdn.gob.ar/sesiones/" },
    { texto: "Senado de la Nación", organismo: "Senado de la Nación", url: "https://www.senado.gob.ar/" },
  ],
  internos: [
    { texto: "Ver leyes y proyectos", destino: { pagina: "leyes" } },
    { texto: "Ver cómo votó cada banca", destino: { pagina: "composicion" } },
    { texto: "Ver la agenda", destino: { pagina: "agenda" } },
  ],
};

export const INFORMATE: FichaPortada[] = [
  {
    id: "como-votar",
    icono: "votar",
    titulo: "Cómo votar",
    resumen: "La Boleta Única, paso a paso.",
    detalle: [
      "En la mesa entregás tu DNI y te dan una sola boleta, con todos los partidos, y una lapicera.",
      "En la cabina marcás una opción por cada cargo, doblás la boleta y la ponés en la urna.",
      "La reforma aprobada en diciembre de 2026 cambió partes de la boleta: antes de votar en 2027, revisá las instrucciones nuevas.",
    ],
    fechas: [],
    oficiales: [
      {
        texto: "Probá el simulador de voto",
        organismo: "Cámara Nacional Electoral",
        url: "https://simuladorbup.electoral.gob.ar/",
      },
      {
        texto: "¿Cómo votamos? (guía de 2025)",
        organismo: "Argentina.gob.ar",
        url: "https://www.argentina.gob.ar/elecciones-2025/como-votamos",
      },
      {
        texto: "Voto accesible",
        organismo: "Argentina.gob.ar",
        url: "https://www.argentina.gob.ar/elecciones-2025/voto-accesible",
      },
    ],
    internos: [{ texto: "Hacer el test de afinidad", destino: { pagina: "afinidad", anio: 2023 } }],
  },
  {
    id: "donde-voto",
    icono: "ubicacion",
    titulo: "Dónde voto",
    resumen: "Consultá el padrón oficial.",
    detalle: [
      "El padrón dice en qué escuela y en qué mesa te toca votar. Se consulta en la página de la Justicia Nacional Electoral, con los datos de tu DNI.",
      "CIVITAS no te pide ni guarda tu DNI.",
    ],
    fechas: [],
    oficiales: [
      PADRON,
      {
        texto: "No fui a votar: qué hago",
        organismo: "Justicia Nacional Electoral",
        url: "https://infractores.padron.gob.ar/",
      },
      {
        texto: "Votar desde el exterior",
        organismo: "Cámara Nacional Electoral",
        url: "https://www.electoral.gob.ar/votoexterior/",
      },
    ],
    internos: [],
  },
  {
    id: "historia",
    icono: "historia",
    titulo: "Historia del voto",
    resumen: "De 1912 a la actualidad.",
    detalle: [
      "1912: la Ley Sáenz Peña establece el voto secreto y obligatorio, solo para varones.",
      "1947: la ley 13.010 reconoce el voto de las mujeres.",
      "1983: vuelve la democracia. Desde ahí empieza nuestra línea de tiempo.",
    ],
    fechas: [],
    oficiales: [
      {
        texto: "Línea de tiempo del voto (PDF)",
        organismo: "Argentina.gob.ar",
        url: "https://www.argentina.gob.ar/sites/default/files/linea_de_tiempo_-_voto_universal._un_recorrido_por_la_historia_electoral_argentina_-_texto_plano_2.pdf",
      },
      {
        texto: "La Ley Sáenz Peña",
        organismo: "Argentina.gob.ar",
        url: "https://www.argentina.gob.ar/node/494057",
      },
      {
        texto: "Museo Electoral",
        organismo: "Cámara Nacional Electoral",
        url: "https://www.padron.gov.ar/cne_museo/",
      },
    ],
    internos: [
      { texto: "Ver la elección de 1983", destino: { pagina: "eleccion", anio: 1983 } },
      { texto: "Conocer los partidos", destino: { pagina: "partidos" } },
    ],
  },
  {
    id: "preguntas",
    icono: "ayuda",
    titulo: "Preguntas frecuentes",
    resumen: "Voto joven, DNI y más.",
    detalle: [
      "Se vota desde los 16 años. Si no vas, solo quedás en el registro de infractores si tenés entre 18 y 70 años.",
      "En estas páginas oficiales están las respuestas a las dudas más comunes y el significado de cada término electoral.",
    ],
    fechas: [],
    oficiales: [
      {
        texto: "El voto en Argentina",
        organismo: "Dirección Nacional Electoral",
        url: "https://www.argentina.gob.ar/dine/el-voto-en-argentina",
      },
      {
        texto: "Voto joven",
        organismo: "Argentina.gob.ar",
        url: "https://www.argentina.gob.ar/interior/observatorioelectoral/voto-joven",
      },
      {
        texto: "Glosario electoral (PDF)",
        organismo: "Dirección Nacional Electoral",
        url: "https://www.argentina.gob.ar/sites/default/files/glosario_electoral_2025.pdf",
      },
    ],
    internos: [{ texto: "Ver cómo se organiza el Estado", destino: { pagina: "estado" } }],
  },
];

export const SUGERENCIAS: Sugerencia[] = [
  {
    id: "afinidad",
    icono: "ayuda",
    titulo: "¿Con quién coincidís más?",
    texto: "Respondé 12 preguntas y compará tus ideas con las propuestas de 2023.",
    enlace: { texto: "Hacer el test", destino: { pagina: "afinidad", anio: 2023 } },
  },
  {
    id: "composicion",
    icono: "composicion",
    titulo: "¿Quién ocupa cada banca?",
    texto: "Mirá el Congreso banca por banca y cómo votó cada persona.",
    enlace: { texto: "Ver el Congreso", destino: { pagina: "composicion" } },
  },
  {
    id: "comparar",
    icono: "partidos",
    titulo: "Compará propuestas",
    texto: "Elegí candidatos de 2023 y mirá qué propuso cada uno, tema por tema.",
    enlace: { texto: "Comparar", destino: { pagina: "eleccion", anio: 2023 } },
  },
  {
    id: "leyes",
    icono: "leyes",
    titulo: "¿Qué aprobó el Congreso?",
    texto: "Buscá una ley y mirá quiénes la votaron.",
    enlace: { texto: "Ver leyes", destino: { pagina: "leyes" } },
  },
];
