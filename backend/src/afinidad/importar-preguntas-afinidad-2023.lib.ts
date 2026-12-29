import { PrismaClient } from "@prisma/client";

interface PosturaSeed {
  apellido: string;
  valor: number;
}

interface PreguntaSeed {
  texto: string;
  temaNombre: string;
  fuentePostura: string;
  posturas: PosturaSeed[];
}

const OPCIONES = [
  { texto: "Muy en desacuerdo", valor: -2 },
  { texto: "En desacuerdo", valor: -1 },
  { texto: "Neutral", valor: 0 },
  { texto: "De acuerdo", valor: 1 },
  { texto: "Muy de acuerdo", valor: 2 },
];

const PREGUNTAS: PreguntaSeed[] = [
  {
    texto:
      "El Estado debería intervenir lo menos posible en la economía, incluso si eso implica reducir empresas públicas y organismos como el Banco Central.",
    temaNombre: "Economía",
    fuentePostura:
      "Milei: eliminación gradual del Banco Central y privatizaciones (etapas 2-3 de su reforma). " +
      "Bullrich: equilibrio fiscal y nueva Carta Orgánica del BCRA (reforma, no eliminación). " +
      "Schiaretti: rechaza el 'ajuste salvaje' y defiende una moneda nacional fuerte (no dolarización), con créditos estatales a la producción. " +
      "Massa: rechaza la antinomia público/privado, propone un 'sistema de equilibrios' con regulación estatal y fortalecer empresas públicas. " +
      "Bregman: nacionalización de la banca, YPF, ferrocarriles, subte e Hidrovía.",
    posturas: [
      { apellido: "Milei", valor: 2 },
      { apellido: "Bullrich", valor: 1 },
      { apellido: "Schiaretti", valor: -1 },
      { apellido: "Massa", valor: -1 },
      { apellido: "Bregman", valor: -2 },
    ],
  },
  {
    texto:
      "Debería facilitarse el despido y reducirse las indemnizaciones laborales, a cambio de más incentivos para contratar formalmente.",
    temaNombre: "Trabajo y Empleo",
    fuentePostura:
      "Milei: fin de las indemnizaciones por despido sin causa, reemplazadas por un seguro de desempleo. " +
      "Bullrich: fin de la 'industria del juicio' laboral, fondos de cese laboral voluntarios. " +
      "Schiaretti: aclara explícitamente que 'la legislación laboral no crea empleo por sí sola' — apuesta a créditos e incentivos, no a flexibilizar el despido. " +
      "Massa: recuperar y 'promover nuevos' derechos laborales, recuperar participación del salario en el ingreso. " +
      "Bregman: prohibición de despidos.",
    posturas: [
      { apellido: "Milei", valor: 2 },
      { apellido: "Bullrich", valor: 1 },
      { apellido: "Schiaretti", valor: -1 },
      { apellido: "Massa", valor: -2 },
      { apellido: "Bregman", valor: -2 },
    ],
  },
  {
    texto:
      "Los programas sociales deberían depender de una contraprestación laboral o de estudio, en vez de ser una transferencia incondicional.",
    temaNombre: "Pobreza y Protección Social",
    fuentePostura:
      "Bullrich: reforma de Potenciar Trabajo 'a la baja y condicionado a contraprestación', explícito. " +
      "Bregman: aumento de jubilaciones/salarios y derogación de la reforma jubilatoria, sin condicionamiento — protección universal. " +
      "Milei, Schiaretti y Massa no especifican este mecanismo puntual en sus plataformas (Milei se enfoca en salud/educación vía vouchers, Schiaretti solo enumera poblaciones prioritarias sin mecanismo, Massa habla de 'política integral de cuidados' y 'economía popular' sin condicionalidad) — quedan sin postura en vez de inferirla.",
    posturas: [
      { apellido: "Bullrich", valor: 2 },
      { apellido: "Bregman", valor: -2 },
    ],
  },
  {
    texto:
      "El financiamiento de la educación debería entregarse directamente a las familias (por ejemplo, mediante un sistema de vouchers), en vez de destinarse a las escuelas e universidades públicas.",
    temaNombre: "Educación",
    fuentePostura:
      "Milei: sistema de vouchers/cheque educativo, descentralización del presupuesto hacia las familias, explícito. " +
      "Schiaretti: 'sostener y mejorar el presupuesto de universidades públicas', defensa explícita del financiamiento institucional. " +
      "Bregman: defensa de la educación pública y laica. " +
      "Bullrich (evaluación integral, acuerdos por provincia, carrera docente) y Massa (solo menciona una 'revolución educativa' sin desarrollo) no abordan vouchers ni el mecanismo de financiamiento — quedan sin postura.",
    posturas: [
      { apellido: "Milei", valor: 2 },
      { apellido: "Schiaretti", valor: -1 },
      { apellido: "Bregman", valor: -2 },
    ],
  },
  {
    texto:
      "La salud pública debería ser gratuita y sin arancelamiento alguno para los pacientes, financiada íntegramente por el Estado.",
    temaNombre: "Salud",
    fuentePostura:
      "Milei: arancelamiento explícito de prestaciones médicas y seguro universal tipo voucher. " +
      "Bullrich: salud universal con foco en atención primaria e integración de subsectores. " +
      "Schiaretti: autoridad única del Sistema Nacional de Salud, redes integradas con eje en el primer nivel de atención. " +
      "Massa: 'sistema de salud integrado', medicamentos gratuitos, elección libre de prestadores en el PAMI. " +
      "Bregman: salud pública centralizada y con financiamiento garantizado, explícito.",
    posturas: [
      { apellido: "Milei", valor: -2 },
      { apellido: "Bullrich", valor: 1 },
      { apellido: "Schiaretti", valor: 1 },
      { apellido: "Massa", valor: 1 },
      { apellido: "Bregman", valor: 2 },
    ],
  },
  {
    texto:
      "Se debería endurecer las penas y ampliar el rol de las fuerzas de seguridad (incluidas las Fuerzas Armadas) para combatir el delito.",
    temaNombre: "Seguridad",
    fuentePostura:
      "Milei: baja de la edad de imputabilidad, gestión público-privada de cárceles, militarización de institutos durante la transición. " +
      "Bullrich: traspaso de fuerzas federales a Rosario/conurbano, apoyo logístico de las FF.AA., cárceles de máxima seguridad, fin de la excarcelación para narcotráfico/lavado. " +
      "Schiaretti: mezcla prevención social del delito y desarme (fortalecer la ANMaC 'promueve el desarme') con más efectivos federales y control de fronteras — posición mixta, ni mano dura ni garantista. " +
      "Massa: pide fuerzas de seguridad 'respetuosas de los derechos humanos... ciudadana y democrática', framing explícitamente opuesto a la mano dura, sin detalle operativo. " +
      "Bregman: fin del 'gatillo fácil' policial.",
    posturas: [
      { apellido: "Milei", valor: 2 },
      { apellido: "Bullrich", valor: 2 },
      { apellido: "Schiaretti", valor: 0 },
      { apellido: "Massa", valor: -1 },
      { apellido: "Bregman", valor: -2 },
    ],
  },
  {
    texto: "Debería implementarse el juicio por jurados y el sistema acusatorio en todo el país.",
    temaNombre: "Justicia",
    fuentePostura:
      "Schiaretti: 'implementación del sistema acusatorio en todo el territorio nacional' e 'implementación inmediata de juicios por jurado', explícito y textual. " +
      "Bullrich: sistema acusatorio, con prioridad declarada para Rosario/Santa Fe (no 'todo el país' explícitamente, pero mismo mecanismo). " +
      "Milei (reforma del Consejo de la Magistratura), Massa (foco en Memoria/Verdad/Justicia de DD.HH., sin mención a juicio por jurado) y Bregman (elección popular de jueces y fiscales, mecanismo distinto) no abordan este mecanismo puntual — quedan sin postura.",
    posturas: [
      { apellido: "Schiaretti", valor: 2 },
      { apellido: "Bullrich", valor: 1 },
    ],
  },
  {
    texto:
      "El Estado nacional debería reducir su tamaño y su cantidad de ministerios, en vez de mantenerse como está o crecer.",
    temaNombre: "Estado y Transparencia",
    fuentePostura:
      "Milei: reducción de los ministerios nacionales de 18 a 8, explícito. " +
      "Bullrich: su eje de Estado se enfoca en integridad/transparencia y empleo público por concurso, no en el tamaño del Estado — posición neutral en este eje puntual. " +
      "Massa: rejerarquización de los Ministerios de Salud, Trabajo y Ciencia/Tecnología, y fortalecer empresas públicas nacionales — explícitamente en la dirección contraria a achicar el Estado. " +
      "Schiaretti (foco en federalismo/coparticipación, sin mención al tamaño del Estado) y Bregman (sin eje de Estado y Transparencia en su plataforma) quedan sin postura.",
    posturas: [
      { apellido: "Milei", valor: 2 },
      { apellido: "Bullrich", valor: 0 },
      { apellido: "Massa", valor: -2 },
    ],
  },
  {
    texto:
      "Argentina debería profundizar su integración con el Mercosur y con América Latina, en vez de priorizar acuerdos bilaterales con potencias como EE.UU.",
    temaNombre: "Relaciones Exteriores",
    fuentePostura:
      "Bullrich: reinserción multilateral (G20/OEA/OMC/OCDE) y relanzamiento del Mercosur y del acuerdo con la UE, explícito. " +
      "Schiaretti: 'fortalecimiento del MERCOSUR y vínculos con Brasil/Chile', 'regionalismo abierto', explícito. " +
      "Massa: integración regional y multilateralismo como principio explícito de su política exterior. " +
      "Bregman: política exterior explícitamente 'antiimperialista' (Malvinas, Cuba, Palestina) — orientación de solidaridad latinoamericana antes que alineamiento con EE.UU. " +
      "Milei no tiene un eje de Relaciones Exteriores en su plataforma (no está documentado) — queda sin postura.",
    posturas: [
      { apellido: "Bullrich", valor: 2 },
      { apellido: "Schiaretti", valor: 2 },
      { apellido: "Massa", valor: 1 },
      { apellido: "Bregman", valor: 2 },
    ],
  },
  {
    texto:
      "Argentina debería fijarse metas ambientales concretas y vinculantes (como reducir la deforestación o los plásticos de un solo uso), aunque eso implique restricciones a ciertas actividades productivas.",
    temaNombre: "Ambiente",
    fuentePostura:
      "Schiaretti: 'deforestación neta cero para 2030' y 'eliminación inmediata de plásticos de un solo uso', metas explícitas y concretas. " +
      "Bregman: freno a la megaminería como principal planteo ambiental, explícitamente restrictivo sobre una actividad productiva. " +
      "Bullrich: sustentabilidad ambiental como 'pilar transversal' de la agenda económica, sin ninguna meta concreta o vinculante documentada. " +
      "Massa: adaptación/mitigación al cambio climático en términos genéricos, y acompaña la 'minería sostenible' como actividad a impulsar (no a restringir). " +
      "Milei no tiene un eje de Ambiente en su plataforma (no está documentado) — queda sin postura.",
    posturas: [
      { apellido: "Schiaretti", valor: 2 },
      { apellido: "Bregman", valor: 2 },
      { apellido: "Bullrich", valor: 0 },
      { apellido: "Massa", valor: -1 },
    ],
  },
  {
    texto:
      "El Estado debería impulsar políticas activas específicas para reducir la brecha de género y proteger los derechos de las diversidades (por ejemplo, licencias parentales extendidas o programas de inserción laboral para mujeres).",
    temaNombre: "Género y Diversidad",
    fuentePostura:
      "Schiaretti: diagnóstico explícito de femicidios y brecha salarial, 'Sala Cuna', recalificación técnica para mujeres, extensión de licencia por maternidad/paternidad — el eje más desarrollado de los 5 en este tema. " +
      "Bregman: derechos de género y de la comunidad LGBT+, cumplimiento efectivo de la Ley de Aborto. " +
      "Bullrich: menciona 'género' solo como parte de la 'agenda de liderazgo' internacional (junto a DD.HH. y cambio climático), sin desarrollo de política doméstica — postura más débil pero presente. " +
      "Milei: elimina la obligatoriedad de la ESI y no trata género/diversidades como eje propio — único punto documentado, en sentido contrario a esta proposición. " +
      "Massa: el documento NO aborda este tema como política sustantiva (solo lenguaje inclusivo genérico en la retórica de convocatoria al diálogo) — confirmado releyendo el PDF completo, queda sin postura en vez de inferirla de la coalición.",
    posturas: [
      { apellido: "Schiaretti", valor: 2 },
      { apellido: "Bregman", valor: 2 },
      { apellido: "Bullrich", valor: 1 },
      { apellido: "Milei", valor: -2 },
    ],
  },
  {
    texto:
      "Debería eliminarse o reducirse fuertemente la carga impositiva sobre las exportaciones agropecuarias (retenciones).",
    temaNombre: "Producción, Agro y Energía",
    fuentePostura:
      "Milei: fin de las retenciones al agro, explícito. " +
      "Schiaretti: 'eliminación gradual de las retenciones a las exportaciones', explícito (mencionado dos veces en su plataforma). " +
      "Bregman: reforma agraria con expropiaciones y gravar a los sectores de mayores ingresos — orientación explícitamente contraria a aliviar la carga impositiva del agro-exportador. " +
      "Bullrich (reformas sectoriales en agroindustria/minería/energía, sin mención a retenciones) y Massa (metas de exportación y sustitución de importaciones, sin mención a retenciones) no abordan este mecanismo puntual — quedan sin postura.",
    posturas: [
      { apellido: "Milei", valor: 2 },
      { apellido: "Schiaretti", valor: 2 },
      { apellido: "Bregman", valor: -2 },
    ],
  },
];

export interface ResultadoImportacionPreguntasAfinidad2023 {
  preguntasCreadas: number;
  preguntasExistentes: number;
  posturasCreadas: number;
  posturasActualizadas: number;
}

export async function importarPreguntasAfinidad2023(
  prisma: PrismaClient,
  opciones: { log?: (mensaje: string) => void } = {},
): Promise<ResultadoImportacionPreguntasAfinidad2023> {
  const log = opciones.log ?? (() => {});
  const resultado: ResultadoImportacionPreguntasAfinidad2023 = {
    preguntasCreadas: 0,
    preguntasExistentes: 0,
    posturasCreadas: 0,
    posturasActualizadas: 0,
  };

  const eleccion2023 = await prisma.eleccion.findFirst({
    where: { nombre: "Elección Presidencial 2023", anio: 2023 },
  });
  if (!eleccion2023) throw new Error("No existe la Elección Presidencial 2023 — ¿se corrió importar:eleccion-2023?");

  for (const p of PREGUNTAS) {
    const tema = await prisma.tema.findUnique({ where: { nombre: p.temaNombre } });
    if (!tema) throw new Error(`Tema "${p.temaNombre}" no existe — ¿se corrió el seed y la carga de la Elección 2023?`);

    let pregunta = await prisma.preguntaAfinidad.findFirst({
      where: { texto: p.texto, temaId: tema.id, eleccionId: eleccion2023.id },
    });
    if (pregunta) {
      resultado.preguntasExistentes++;
      log(`Pregunta ya existe, se omite: "${p.texto.slice(0, 60)}..."`);
    } else {
      pregunta = await prisma.preguntaAfinidad.create({
        data: {
          texto: p.texto,
          temaId: tema.id,
          eleccionId: eleccion2023.id,
          opciones: { create: OPCIONES },
        },
      });
      resultado.preguntasCreadas++;
      log(`Pregunta creada (${p.temaNombre}): "${p.texto.slice(0, 60)}..."`);
    }

    for (const postura of p.posturas) {
      const candidato = await prisma.candidato.findFirst({ where: { apellido: postura.apellido } });
      if (!candidato)
        throw new Error(`Candidato con apellido "${postura.apellido}" no existe — ¿se corrió importar:eleccion-2023?`);

      const existente = await prisma.partidoPosicionAfinidad.findUnique({
        where: { partidoId_preguntaId: { partidoId: candidato.partidoId, preguntaId: pregunta.id } },
      });
      if (existente) {
        if (existente.valor !== postura.valor) {
          await prisma.partidoPosicionAfinidad.update({ where: { id: existente.id }, data: { valor: postura.valor } });
          resultado.posturasActualizadas++;
        }
      } else {
        await prisma.partidoPosicionAfinidad.create({
          data: { partidoId: candidato.partidoId, preguntaId: pregunta.id, valor: postura.valor },
        });
        resultado.posturasCreadas++;
      }
    }
  }

  return resultado;
}
