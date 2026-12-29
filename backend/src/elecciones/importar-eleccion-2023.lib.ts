import { PrismaClient } from "@prisma/client";

const FECHA_PRESENTACION_PLATAFORMAS_2023 = new Date("2023-06-14");

const TEMAS_NUEVOS = [
  { nombre: "Trabajo y Empleo", descripcion: "Legislación laboral, empleo formal e informal, sindicatos." },
  {
    nombre: "Pobreza y Protección Social",
    descripcion: "Planes sociales, protección de la niñez, vivienda, jubilaciones.",
  },
  { nombre: "Justicia", descripcion: "Poder Judicial, Corte Suprema, sistema penal y de magistrados." },
  {
    nombre: "Estado y Transparencia",
    descripcion: "Reforma del Estado, empleo público, integridad institucional, federalismo.",
  },
  { nombre: "Relaciones Exteriores", descripcion: "Política exterior, comercio internacional, integración regional." },
  { nombre: "Género y Diversidad", descripcion: "Derechos de género, diversidad sexual y políticas de igualdad." },
  {
    nombre: "Producción, Agro y Energía",
    descripcion: "Política productiva, agroindustria, energía e infraestructura.",
  },
] as const;

interface PropuestaSeed {
  titulo: string;
  descripcionResumida: string;
  temas: string[];
}

interface CandidatoSeed {
  nombre: string;
  apellido: string;
  companeroFormula: string;
  companeroFormulaBiografia: string;
  biografia: string;
  partidoNombre: string;
  propuestas: PropuestaSeed[];
  esGanador?: boolean;
}

const DESCRIPCION_PARTIDOS: Record<string, string> = {
  "La Libertad Avanza":
    'Partido liberal liderado por Javier Milei. Su plataforma 2023 ("Bases de Acción Política y Plataforma Electoral Nacional") abre con un preámbulo centrado en el liberalismo como misión, visión y valores, y propone un plan de reformas en tres etapas: recorte del gasto público y reforma tributaria y laboral; privatizaciones y reforma previsional; y eliminación gradual del Banco Central con dolarización o competencia de monedas.',
  "Juntos por el Cambio":
    'Coalición integrada por la UCR, el PRO y la Coalición Cívica. Su plataforma 2023 ("La Argentina que podemos ser") se presenta con un relato de las tres tradiciones que la conforman —la democrática de la UCR, la liberal del PRO y la republicana de la CC— y hace una autocrítica del gobierno 2015-2019 antes de desarrollar sus ejes de estabilización económica, empleo, educación, salud, seguridad y reforma del Estado.',
  "Frente de Todos":
    'Coalición peronista que en 2023 compitió bajo el nombre Unión por la Patria. Su plataforma, escrita en prosa corrida sin numeración de temas, se organiza en cuatro apartados: "Hacia un nuevo pacto democrático", "Hacia una indiscutible independencia económica", "Hacia una anhelada justicia social" y "Hacia una irrenunciable soberanía política".',
  "Hacemos por Nuestro País":
    'Espacio provincial liderado por Juan Schiaretti. Su plataforma 2023 se organiza en 12 ejes temáticos prolijos, que abren con "Queremos un país normal" y "Una Democracia con Calidad Institucional", y cubren desde federalismo y economía hasta educación, salud, seguridad, género y ambiente.',
  "Frente de Izquierda y de Trabajadores - Unidad":
    "Frente conformado por el PTS, el Partido Obrero e Izquierda Socialista. Su plataforma 2023 presenta una lista plana de 25 puntos programáticos —sin preámbulo narrativo propio— que van desde el salario mínimo indexado a la canasta familiar hasta la nacionalización de la banca, YPF y los ferrocarriles, y el rechazo a la deuda con el FMI.",
};

const FUENTE_MILEI =
  "https://www.electoral.gob.ar/nuevo/paginas/pdf/plataformas/2023/GENERALES/ON%20135%20LA%20LIBERTAD%20AVANZA%20PLATAFORMA.pdf";
const FUENTE_BULLRICH =
  "https://www.electoral.gob.ar/nuevo/paginas/pdf/plataformas/2023/GENERALES/ON%20132%20JUNTOS%20POR%20EL%20CAMBIO.pdf";
const FUENTE_MASSA =
  "https://www.electoral.gob.ar/nuevo/paginas/pdf/plataformas/2023/GENERALES/ON%20134%20UNION%20POR%20LA%20PATRIA%20PLATAFORMA.pdf";
const FUENTE_SCHIARETTI =
  "https://www.electoral.gob.ar/nuevo/paginas/pdf/plataformas/2023/GENERALES/ON%20133%20HACEMOS%20POR%20NUESTRO%20PAIS%20PLATAFORMA.pdf";
const FUENTE_BREGMAN =
  "https://www.electoral.gob.ar/nuevo/paginas/pdf/plataformas/2023/GENERALES/ON%20136%20FRENTE%20DE%20IZQUIERDA%20Y%20DE%20TRABAJADORES%20-%20UNIDAD%20PLATAFORMA.pdf";

const CANDIDATOS: CandidatoSeed[] = [
  {
    nombre: "Javier",
    apellido: "Milei",
    companeroFormula: "Victoria Villarruel",
    companeroFormulaBiografia: "Abogada y ex diputada nacional, especializada en temas de defensa y fuerzas armadas.",
    biografia:
      "Economista. Candidato a presidente por La Libertad Avanza en las elecciones generales de 2023, junto a Victoria Villarruel como candidata a vicepresidenta.",
    partidoNombre: "La Libertad Avanza",
    esGanador: true,
    propuestas: [
      {
        titulo: "Reforma económica en 3 etapas",
        descripcionResumida:
          "Etapa I: recorte del gasto público y reforma tributaria. Etapa II: privatizaciones y reforma previsional (capitalización privada). Etapa III: eliminación gradual del Banco Central, dolarización o libre competencia de monedas, fin del cepo cambiario, fin de las retenciones y unificación cambiaria.",
        temas: ["Economía"],
      },
      {
        titulo: "Reforma laboral",
        descripcionResumida:
          "Reemplazo de las indemnizaciones por despido sin causa por un seguro de desempleo, reducción de cargas patronales, libertad sindical y límites a la reelección de dirigentes gremiales.",
        temas: ["Trabajo y Empleo"],
      },
      {
        titulo: "Vouchers educativos y fin de la ESI obligatoria",
        descripcionResumida:
          "Sistema de vouchers o cheque educativo con descentralización del presupuesto hacia las familias, eliminación de la obligatoriedad de la Educación Sexual Integral y modificación del Estatuto Docente.",
        temas: ["Educación"],
      },
      {
        titulo: "Arancelamiento y seguro universal de salud",
        descripcionResumida:
          "Arancelamiento de prestaciones médicas, auditoría de PAMI y creación de un seguro universal de salud con un legajo curricular abierto tipo voucher.",
        temas: ["Salud"],
      },
      {
        titulo: "Gestión de cárceles y baja de la edad de imputabilidad",
        descripcionResumida:
          "Gestión público-privada de las cárceles, reducción de la edad de imputabilidad, desregulación de la tenencia de armas y una base de datos nacional de prófugos y vehículos.",
        temas: ["Seguridad"],
      },
      {
        titulo: "Reforma del Consejo de la Magistratura",
        descripcionResumida:
          "Reforma del Consejo de la Magistratura, dentro del mismo eje de reforma judicial y de seguridad del programa.",
        temas: ["Justicia"],
      },
      {
        titulo: "Achicamiento del Estado",
        descripcionResumida:
          "Reducción de los ministerios nacionales de 18 a 8 y achicamiento general del Estado, en paralelo a la eliminación gradual del Banco Central.",
        temas: ["Estado y Transparencia"],
      },
      {
        titulo: "Apertura comercial y fin de las retenciones al agro",
        descripcionResumida:
          "Fin de las retenciones e Ingresos Brutos al agro, derogación de la Ley de Tierras (26.737), apertura comercial y, en infraestructura, industria naval, polos tecnológicos y de IA, energías renovables, 5G y generadores nucleares.",
        temas: ["Producción, Agro y Energía"],
      },
    ],
  },
  {
    nombre: "Patricia",
    apellido: "Bullrich",
    companeroFormula: "Luis Petri",
    companeroFormulaBiografia: "Abogado y diputado nacional por Mendoza (UCR).",
    biografia:
      'Candidata a presidenta por Juntos por el Cambio en las elecciones generales de 2023, junto a Luis Petri como candidato a vicepresidente. Plataforma "Anexo II: La Argentina que podemos ser", certificada notarialmente en CABA el 14/06/2023.',
    partidoNombre: "Juntos por el Cambio",
    propuestas: [
      {
        titulo: "Estabilización con equilibrio fiscal",
        descripcionResumida:
          "Plan de estabilización con equilibrio fiscal primario, baja responsable de impuestos e independencia del Banco Central mediante una nueva Carta Orgánica, y fin de los tipos de cambio múltiples y del cepo cambiario.",
        temas: ["Economía"],
      },
      {
        titulo: "Fin de la industria del juicio laboral",
        descripcionResumida:
          "Fin de la 'industria del juicio' laboral, fondos de cese laboral voluntarios, un estatuto para PyMEs, un plan federal de empleo joven y medidas para la participación laboral femenina.",
        temas: ["Trabajo y Empleo"],
      },
      {
        titulo: "Potenciar Trabajo condicionado y protección de la niñez",
        descripcionResumida:
          "Reforma de Potenciar Trabajo hacia la baja y condicionado a contraprestación, integración de trabajadores informales, protección universal de la niñez y transferencia directa de recursos a los hogares en vez de distribución estatal de alimentos.",
        temas: ["Pobreza y Protección Social"],
      },
      {
        titulo: "Evaluación educativa y carrera docente",
        descripcionResumida:
          "Evaluación integral del sistema educativo, acuerdos por provincia, una carrera docente con dos recorridos, un plan de alfabetización, secundaria técnica con prácticas profesionalizantes y carreras universitarias cortas.",
        temas: ["Educación"],
      },
      {
        titulo: "Integración de subsectores de salud",
        descripcionResumida:
          "Salud universal con foco en atención primaria, integración de los subsectores público, de obras sociales y privado, una agencia nacional de evaluación de tecnología sanitaria y fortalecimiento de la enfermería.",
        temas: ["Salud"],
      },
      {
        titulo: "Traspaso de fuerzas federales y cárceles de máxima seguridad",
        descripcionResumida:
          "Traspaso de fuerzas federales a Rosario y el conurbano bonaerense, apoyo logístico de las Fuerzas Armadas, cárceles de máxima seguridad, fin de la excarcelación para narcotráfico y lavado, y nacionalización de 'Barrios Seguros'.",
        temas: ["Seguridad"],
      },
      {
        titulo: "Integración de la Corte Suprema y ficha limpia",
        descripcionResumida:
          "Completar la integración de la Corte Suprema, un sistema transparente de selección de magistrados, 'ficha limpia' para candidatos, ley de extinción de dominio, sistema acusatorio (prioridad Rosario/Santa Fe) y asistencia a víctimas bajo la Ley 27.372.",
        temas: ["Justicia"],
      },
      {
        titulo: "Ley de integridad y digitalización del Estado",
        descripcionResumida:
          "Ley de integridad pública (regulación de indultos, prohibición en causas de corrupción), digitalización del Estado, ingreso al empleo público por concurso y empresas públicas con estándares de transparencia tipo Bolsa de Valores.",
        temas: ["Estado y Transparencia"],
      },
      {
        titulo: "Reinserción multilateral",
        descripcionResumida:
          "Reinserción en organismos multilaterales (G20, OEA, OMC, OCDE), relanzamiento del Mercosur y del acuerdo con la Unión Europea, agenda bilateral con Asia, Medio Oriente y África, y reafirmación del reclamo de soberanía sobre Malvinas y el Atlántico Sur.",
        temas: ["Relaciones Exteriores"],
      },
      {
        titulo: "Reformas sectoriales en agroindustria y energía",
        descripcionResumida:
          "Plan de transporte e infraestructura, perfil de país exportador y reformas sectoriales en agroindustria, minería transparente y energía (incluido Vaca Muerta).",
        temas: ["Producción, Agro y Energía"],
      },
      {
        titulo: "Sustentabilidad ambiental como pilar transversal",
        descripcionResumida:
          "La sustentabilidad ambiental se plantea como un 'pilar transversal' del programa económico y de la agenda internacional, sin un eje propio dedicado.",
        temas: ["Ambiente"],
      },
    ],
  },
  {
    nombre: "Sergio",
    apellido: "Massa",
    companeroFormula: "Agustín Rossi",
    companeroFormulaBiografia: "Ex ministro de Defensa de la Nación y diputado nacional por Santa Fe.",
    biografia:
      "Candidato a presidente por Unión por la Patria en las elecciones generales de 2023, junto a Agustín Rossi como candidato a vicepresidente. En nuestra base, 'Unión por la Patria' está registrado como alias del mismo partido ya cargado como 'Frente de Todos' (sucesión de la misma coalición desde 2023).",
    partidoNombre: "Frente de Todos",
    propuestas: [
      {
        titulo: "Hacia un nuevo pacto democrático",
        descripcionResumida:
          "Sección de apertura del programa de gobierno, centrada en un nuevo pacto democrático como marco institucional del resto de las propuestas.",
        temas: ["Estado y Transparencia"],
      },
      {
        titulo: "Independencia económica: salarios, precios e impuestos",
        descripcionResumida:
          "Dentro de 'Hacia una indiscutible independencia económica': actualización de salarios y precios, y una reforma impositiva orientada al desarrollo. Sin un plan económico detallado por punto (documento de prosa corrida, no una lista numerada).",
        temas: ["Economía"],
      },
      {
        titulo: "Defensa de los derechos laborales",
        descripcionResumida:
          "Dentro de 'Hacia una indiscutible independencia económica': defensa de los derechos laborales y actualización salarial.",
        temas: ["Trabajo y Empleo"],
      },
      {
        titulo: "Fortalecimiento de la educación pública",
        descripcionResumida:
          "Mencionada dentro de 'Hacia una indiscutible independencia económica', junto con salud y ciencia y tecnología, sin desarrollo en puntos separados.",
        temas: ["Educación"],
      },
      {
        titulo: "Fortalecimiento del sistema de salud",
        descripcionResumida:
          "Mencionado dentro de 'Hacia una indiscutible independencia económica', como parte de la lista de áreas a fortalecer.",
        temas: ["Salud"],
      },
      {
        titulo: "Energía y agro como sectores estratégicos",
        descripcionResumida:
          "Dentro de 'Hacia una indiscutible independencia económica': impulso a la energía y al agro como sectores estratégicos para el desarrollo.",
        temas: ["Producción, Agro y Energía"],
      },
      {
        titulo: "Hacia una anhelada justicia social",
        descripcionResumida:
          "Sección dedicada a la justicia social, sin un desglose de medidas puntuales (documento narrativo, no una lista de puntos).",
        temas: ["Pobreza y Protección Social"],
      },
      {
        titulo: "Hacia una irrenunciable soberanía política",
        descripcionResumida:
          "Sección de cierre del documento, centrada en la soberanía política, bajo la consigna 'Es por la Patria'.",
        temas: ["Relaciones Exteriores"],
      },
    ],
  },
  {
    nombre: "Juan",
    apellido: "Schiaretti",
    companeroFormula: "Florencio Randazzo",
    companeroFormulaBiografia: "Ex ministro del Interior y Transporte de la Nación.",
    biografia:
      "Candidato a presidente por Hacemos por Nuestro País en las elecciones generales de 2023, junto a Florencio Randazzo como candidato a vicepresidente.",
    partidoNombre: "Hacemos por Nuestro País",
    propuestas: [
      {
        titulo: "Calidad institucional y federalismo real",
        descripcionResumida:
          "Dos ejes institucionales de la plataforma: 'Una Democracia con Calidad Institucional' y 'Un Federalismo Real', orientados a fortalecer las instituciones democráticas y la relación entre Nación y provincias.",
        temas: ["Estado y Transparencia"],
      },
      {
        titulo: "Una economía sana y vigorosa",
        descripcionResumida: "Eje dedicado a la política económica, planteado como base del programa de gobierno.",
        temas: ["Economía"],
      },
      {
        titulo: "Producción y trabajo con justicia social",
        descripcionResumida:
          "Eje que vincula la política productiva con la generación de empleo, bajo el título 'Una Argentina de Producción y Trabajo con Justicia Social'.",
        temas: ["Trabajo y Empleo", "Producción, Agro y Energía"],
      },
      {
        titulo: "Desarrollo social sostenible y equitativo",
        descripcionResumida: "Eje dedicado a las políticas de desarrollo social y equidad.",
        temas: ["Pobreza y Protección Social"],
      },
      {
        titulo: "Educación de calidad y alcance universal",
        descripcionResumida:
          "Eje 'Una Educación de Calidad, Actualizada y de Alcance Universal', dedicado a la política educativa.",
        temas: ["Educación"],
      },
      {
        titulo: "Nueva política de salud pública",
        descripcionResumida: "Eje 'Una Nueva y Eficaz Política de Salud Pública'.",
        temas: ["Salud"],
      },
      {
        titulo: "Seguridad ciudadana con prevención",
        descripcionResumida: "Eje 'Una Seguridad Ciudadana con Prevención y Sanción Efectiva del Delito'.",
        temas: ["Seguridad"],
      },
      {
        titulo: "Integridad y oportunidades para mujeres y diversidades",
        descripcionResumida:
          "Eje 'Una Política que Asegure la Integridad, Derechos y Oportunidades a las Mujeres y a las Diversidades'.",
        temas: ["Género y Diversidad"],
      },
      {
        titulo: "Ambiente cuidado mirando al futuro",
        descripcionResumida: "Eje 'Un Ambiente Cuidado en el Presente, Mirando al Futuro'.",
        temas: ["Ambiente"],
      },
      {
        titulo: "Una Argentina inserta en el mundo",
        descripcionResumida: "Eje de política exterior, bajo el título 'Una Argentina Inserta en el Mundo'.",
        temas: ["Relaciones Exteriores"],
      },
    ],
  },
  {
    nombre: "Myriam",
    apellido: "Bregman",
    companeroFormula: "Nicolás del Caño",
    companeroFormulaBiografia: "Dirigente del PTS y ex diputado nacional por Mendoza.",
    biografia:
      "Candidata a presidenta por el Frente de Izquierda y de Trabajadores - Unidad en las elecciones generales de 2023, junto a Nicolás del Caño como candidato a vicepresidente.",
    partidoNombre: "Frente de Izquierda y de Trabajadores - Unidad",
    propuestas: [
      {
        titulo: "Ruptura con el FMI y nacionalización de sectores estratégicos",
        descripcionResumida:
          "Eliminación del IVA y el Impuesto a las Ganancias para trabajadores, gravando en cambio a los sectores de mayores ingresos; ruptura con los acuerdos con el FMI; nacionalización de la banca, YPF, los ferrocarriles, el subte y la Hidrovía.",
        temas: ["Economía"],
      },
      {
        titulo: "Salario mínimo indexado y prohibición de despidos",
        descripcionResumida:
          "Salario mínimo indexado a la canasta familiar, aumento de salarios y jubilaciones, prohibición de despidos y democracia sindical.",
        temas: ["Trabajo y Empleo"],
      },
      {
        titulo: "Derogación de la reforma jubilatoria y plan de vivienda",
        descripcionResumida: "Derogación de la reforma jubilatoria vigente y un plan de vivienda.",
        temas: ["Pobreza y Protección Social"],
      },
      {
        titulo: "Salud pública centralizada",
        descripcionResumida: "Salud pública centralizada y con financiamiento garantizado.",
        temas: ["Salud"],
      },
      {
        titulo: "Reforma agraria con expropiaciones",
        descripcionResumida:
          "Reforma agraria con expropiaciones, en el marco de la nacionalización de sectores estratégicos como YPF y la Hidrovía.",
        temas: ["Producción, Agro y Energía"],
      },
      {
        titulo: "Freno a la megaminería",
        descripcionResumida: "Freno a la megaminería como principal planteo ambiental de la plataforma.",
        temas: ["Ambiente"],
      },
      {
        titulo: "Educación pública y laica",
        descripcionResumida: "Defensa de la educación pública y laica.",
        temas: ["Educación"],
      },
      {
        titulo: "Derechos de género y cumplimiento de la Ley de Aborto",
        descripcionResumida:
          "Derechos de género y de la comunidad LGBT+ (incluido el reclamo de 'aparición con vida de Tehuel') y cumplimiento efectivo de la Ley de Interrupción Voluntaria del Embarazo.",
        temas: ["Género y Diversidad"],
      },
      {
        titulo: "Fin del gatillo fácil",
        descripcionResumida: "Fin del 'gatillo fácil' policial.",
        temas: ["Seguridad"],
      },
      {
        titulo: "Elección popular de jueces y fiscales",
        descripcionResumida:
          "Elección popular de jueces y fiscales, y justicia por víctimas de la represión y el gatillo fácil, nombradas específicamente en la plataforma.",
        temas: ["Justicia"],
      },
      {
        titulo: "Política exterior antiimperialista",
        descripcionResumida: "Política exterior antiimperialista, con posiciones sobre Malvinas, Cuba y Palestina.",
        temas: ["Relaciones Exteriores"],
      },
    ],
  },
];

const FUENTE_POR_APELLIDO: Record<string, string> = {
  Milei: FUENTE_MILEI,
  Bullrich: FUENTE_BULLRICH,
  Massa: FUENTE_MASSA,
  Schiaretti: FUENTE_SCHIARETTI,
  Bregman: FUENTE_BREGMAN,
};

const PARTIDOS_NUEVOS = [
  { nombre: "Juntos por el Cambio", siglas: "JxC", colorHex: "#FFD200" },
  { nombre: "Hacemos por Nuestro País", siglas: "HxNP", colorHex: "#059669" },
  {
    nombre: "Frente de Izquierda y de Trabajadores - Unidad",
    siglas: "FIT-U",
    colorHex: "#881337",
  },
].map((p) => ({ ...p, descripcion: DESCRIPCION_PARTIDOS[p.nombre] }));

export interface ResultadoImportacionEleccion2023 {
  temasCreados: number;
  partidosCreados: number;
  candidatosCreados: number;
  candidatosActualizados: number;
  propuestasCreadas: number;
  propuestasExistentes: number;
}

export async function importarEleccion2023(
  prisma: PrismaClient,
  opciones: { log?: (mensaje: string) => void } = {},
): Promise<ResultadoImportacionEleccion2023> {
  const log = opciones.log ?? (() => {});
  const resultado: ResultadoImportacionEleccion2023 = {
    temasCreados: 0,
    partidosCreados: 0,
    candidatosCreados: 0,
    candidatosActualizados: 0,
    propuestasCreadas: 0,
    propuestasExistentes: 0,
  };

  log("Creando temas nuevos (si no existen)...");
  const temasPorNombre = new Map<string, { id: string }>();
  for (const t of TEMAS_NUEVOS) {
    const existente = await prisma.tema.findUnique({ where: { nombre: t.nombre } });
    if (existente) {
      temasPorNombre.set(t.nombre, existente);
      continue;
    }
    const creado = await prisma.tema.create({ data: t });
    temasPorNombre.set(t.nombre, creado);
    resultado.temasCreados++;
  }
  for (const nombre of ["Economía", "Educación", "Seguridad", "Salud", "Ambiente"]) {
    const existente = await prisma.tema.findUnique({ where: { nombre } });
    if (!existente) throw new Error(`Tema esperado "${nombre}" no existe — ¿se corrió el seed demo?`);
    temasPorNombre.set(nombre, existente);
  }

  log("Creando cargos (Presidente)...");
  const cargoPresidente = await prisma.cargo.upsert({
    where: { nombre: "Presidente" },
    update: {},
    create: { nombre: "Presidente" },
  });

  log("Creando la Elección Presidencial 2023 (si no existe)...");
  let eleccion2023 = await prisma.eleccion.findFirst({
    where: { nombre: "Elección Presidencial 2023", anio: 2023 },
  });
  if (!eleccion2023) {
    eleccion2023 = await prisma.eleccion.create({
      data: {
        nombre: "Elección Presidencial 2023",
        pais: "Argentina",
        anio: 2023,
        tipo: "PRESIDENCIAL",
        fecha: new Date("2023-10-22"),
      },
    });
  }

  log("Resolviendo partidos (reusar La Libertad Avanza / Frente de Todos, crear los 3 nuevos)...");
  const partidosPorNombre = new Map<string, { id: string }>();
  for (const nombre of ["La Libertad Avanza", "Frente de Todos"]) {
    const partido = await prisma.partidoPolitico.findFirst({ where: { nombre } });
    if (!partido) throw new Error(`Partido esperado "${nombre}" no existe — ¿se corrió el seed demo?`);
    const actualizado = await prisma.partidoPolitico.update({
      where: { id: partido.id },
      data: { descripcion: DESCRIPCION_PARTIDOS[nombre] },
    });
    partidosPorNombre.set(nombre, actualizado);
  }
  for (const p of PARTIDOS_NUEVOS) {
    const existente = await prisma.partidoPolitico.findFirst({ where: { nombre: p.nombre } });
    if (existente) {
      const actualizado = await prisma.partidoPolitico.update({
        where: { id: existente.id },
        data: { descripcion: p.descripcion },
      });
      partidosPorNombre.set(p.nombre, actualizado);
      continue;
    }
    const creado = await prisma.partidoPolitico.create({ data: { ...p, bloques: [] } });
    partidosPorNombre.set(p.nombre, creado);
    resultado.partidosCreados++;
  }

  for (const c of CANDIDATOS) {
    const partido = partidosPorNombre.get(c.partidoNombre);
    if (!partido) throw new Error(`Partido "${c.partidoNombre}" no resuelto para ${c.nombre} ${c.apellido}.`);

    let candidato = await prisma.candidato.findFirst({
      where: { nombre: c.nombre, apellido: c.apellido, partidoId: partido.id },
    });
    if (candidato) {
      candidato = await prisma.candidato.update({
        where: { id: candidato.id },
        data: {
          biografia: c.biografia,
          companeroFormula: c.companeroFormula,
          companeroFormulaBiografia: c.companeroFormulaBiografia,
        },
      });
      resultado.candidatosActualizados++;
    } else {
      candidato = await prisma.candidato.create({
        data: {
          nombre: c.nombre,
          apellido: c.apellido,
          biografia: c.biografia,
          companeroFormula: c.companeroFormula,
          companeroFormulaBiografia: c.companeroFormulaBiografia,
          partidoId: partido.id,
        },
      });
      resultado.candidatosCreados++;
    }

    await prisma.candidatoEleccion.upsert({
      where: { candidatoId_eleccionId: { candidatoId: candidato.id, eleccionId: eleccion2023.id } },
      update: { ganador: c.esGanador ?? false },
      create: {
        candidatoId: candidato.id,
        eleccionId: eleccion2023.id,
        cargoId: cargoPresidente.id,
        ganador: c.esGanador ?? false,
      },
    });

    const fuente = FUENTE_POR_APELLIDO[c.apellido];
    for (const p of c.propuestas) {
      const yaExiste = await prisma.propuesta.findFirst({
        where: { partidoId: partido.id, titulo: p.titulo },
      });
      if (yaExiste) {
        resultado.propuestasExistentes++;
        continue;
      }

      const temaIds = p.temas.map((nombreTema) => {
        const tema = temasPorNombre.get(nombreTema);
        if (!tema) throw new Error(`Tema "${nombreTema}" no resuelto (propuesta "${p.titulo}").`);
        return tema.id;
      });

      await prisma.propuesta.create({
        data: {
          titulo: p.titulo,
          descripcionResumida: p.descripcionResumida,
          partidoId: partido.id,
          temas: { create: temaIds.map((temaId) => ({ temaId })) },
          versiones: {
            create: [
              {
                version: 1,
                descripcion: p.descripcionResumida,
                fuente,
                fecha: FECHA_PRESENTACION_PLATAFORMAS_2023,
              },
            ],
          },
        },
      });
      resultado.propuestasCreadas++;
    }

    log(`  ${c.nombre} ${c.apellido} (${c.partidoNombre}): ${c.propuestas.length} propuesta(s) procesadas.`);
  }

  return resultado;
}
