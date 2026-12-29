export interface LeyConocida {
  nombre: string;
  resumen: string;
}

const ley = (nombre: string, resumen: string): LeyConocida => ({ nombre, resumen });

export const LEYES_CONOCIDAS: Record<string, LeyConocida> = {
  "8871": ley("Ley Sáenz Peña", "Estableció el voto secreto y obligatorio para los varones, en 1912."),
  "13010": ley("Ley de voto femenino", "Reconoció el derecho de las mujeres a votar y a ser elegidas."),
  "19945": ley("Código Electoral Nacional", "Fija las reglas de las elecciones: padrón, boletas, mesas y escrutinio."),
  "24012": ley("Ley de cupo femenino", "Obligó a que al menos el 30 % de las listas fueran mujeres."),
  "26215": ley(
    "Ley de financiamiento de los partidos",
    "Regula de dónde sale y cómo se controla el dinero de los partidos.",
  ),
  "26571": ley("Ley de PASO", "Creó las primarias abiertas, simultáneas y obligatorias."),
  "26774": ley("Ley de voto joven", "Permitió votar desde los 16 años. La multa por no votar rige desde los 18."),
  "27412": ley("Ley de paridad de género", "Las listas al Congreso deben intercalar mujeres y varones."),
  "27781": ley(
    "Ley de Boleta Única de Papel",
    "Una sola boleta, con todos los partidos, para las elecciones nacionales.",
  ),
  "27783": ley("Suspensión de las PASO 2025", "Suspendió las primarias nacionales durante 2025."),
  "26122": ley(
    "Ley de decretos de necesidad y urgencia",
    "Dice cómo controla el Congreso los decretos de necesidad y urgencia, los delegados y los vetos parciales.",
  ),
  "24430": ley("Texto oficial de la Constitución Nacional", "Ordenó publicar la Constitución con la reforma de 1994."),
  "25188": ley("Ley de ética pública", "Obligaciones e incompatibilidades de quienes trabajan en el Estado."),
  "27275": ley("Ley de acceso a la información pública", "Cualquier persona puede pedirle información al Estado."),

  "27742": ley(
    "Ley Bases",
    "Le dio facultades especiales al Gobierno por un año e incluyó privatizaciones, cambios laborales e incentivos a grandes inversiones (RIGI).",
  ),
  "27743": ley("Paquete fiscal", "Moratoria, blanqueo de capitales y cambios en Ganancias y Bienes Personales."),
  "27798": ley("Presupuesto 2026", "Cuánto prevé gastar y recaudar el Estado nacional en 2026."),
  "27541": ley("Ley de Solidaridad Social", "Declaró la emergencia pública y creó el impuesto PAIS, a fines de 2019."),
  "27605": ley("Aporte solidario", "Un pago por única vez de las grandes fortunas, durante la pandemia."),
  "27430": ley("Reforma tributaria de 2017", "Cambió Ganancias y otros impuestos."),
  "27506": ley(
    "Ley de economía del conocimiento",
    "Beneficios impositivos para software, biotecnología y otros servicios.",
  ),
  "23696": ley("Ley de Reforma del Estado", "Habilitó las privatizaciones de empresas públicas en 1989."),
  "23928": ley("Ley de Convertibilidad", "Fijó por ley el valor del dólar en 1991: el “uno a uno”."),
  "25561": ley("Ley de emergencia de 2002", "Terminó con la convertibilidad y declaró la emergencia pública."),
  "24156": ley("Ley de administración financiera", "Cómo se arma, se gasta y se controla el presupuesto del Estado."),
  "26741": ley("Ley de expropiación de YPF", "Expropió el 51 % de YPF, en 2012."),
  "17319": ley("Ley de hidrocarburos", "Regula la exploración y explotación de petróleo y gas."),
  "27328": ley("Ley de participación público-privada", "Contratos entre el Estado y empresas para hacer obras."),
  "24240": ley("Ley de defensa del consumidor", "Derechos de quienes compran productos o contratan servicios."),

  "20744": ley(
    "Ley de Contrato de Trabajo",
    "Derechos y obligaciones de trabajadores y empleadores. La reforma laboral de 2026 cambió varios artículos.",
  ),
  "27802": ley(
    "Ley de modernización laboral",
    "Cambió las reglas de jornada, vacaciones, indemnizaciones, sindicatos y huelga, y creó un fondo para pagar despidos.",
  ),
  "23551": ley("Ley de asociaciones sindicales", "Cómo se forman y funcionan los sindicatos."),
  "24557": ley("Ley de riesgos del trabajo", "Cobertura por accidentes y enfermedades laborales (las ART)."),
  "26844": ley("Ley de casas particulares", "Derechos laborales de quienes trabajan en casas de familia."),
  "27555": ley(
    "Ley de teletrabajo",
    "Reglas para trabajar a distancia. La reforma laboral la deroga desde el 1° de enero de 2027.",
  ),
  "27636": ley("Cupo laboral travesti-trans", "Reserva al menos el 1 % de los puestos del Estado nacional."),
  "24714": ley("Ley de asignaciones familiares", "Quiénes cobran asignaciones por hijo, embarazo y otros motivos."),
  "24241": ley("Sistema de jubilaciones de 1993", "Creó un sistema con jubilación estatal y privada (las AFJP)."),
  "26425": ley("Fin de las AFJP", "Unificó las jubilaciones en un único sistema estatal, en 2008."),
  "27260": ley(
    "Reparación histórica para jubilados",
    "Reajuste de haberes para quienes cobraban de menos; incluyó un blanqueo.",
  ),
  "27426": ley("Movilidad jubilatoria de 2017", "Cambió la fórmula con la que aumentaban las jubilaciones."),

  "23515": ley("Ley de divorcio", "Permitió divorciarse y volver a casarse, desde 1987."),
  "23592": ley("Ley antidiscriminatoria", "Obliga a frenar y reparar los actos discriminatorios."),
  "26061": ley("Ley de protección de la niñez", "Derechos de niñas, niños y adolescentes."),
  "26485": ley(
    "Ley de protección integral a las mujeres",
    "Para prevenir y sancionar la violencia contra las mujeres.",
  ),
  "26618": ley("Matrimonio igualitario", "El matrimonio tiene los mismos requisitos y efectos para todas las parejas."),
  "26743": ley("Ley de identidad de género", "Derecho a que el DNI refleje la identidad de cada persona."),
  "26994": ley("Código Civil y Comercial", "Aprobó el código que rige familia, contratos, herencias y propiedad."),
  "27499": ley("Ley Micaela", "Capacitación obligatoria en género para quienes trabajan en el Estado."),
  "27736": ley("Ley Olimpia", "Reconoce la violencia digital contra las mujeres."),
  "27551": ley(
    "Ley de alquileres de 2020",
    "Contratos de tres años con un ajuste anual por índice. La derogó el DNU 70/2023.",
  ),
  "27737": ley(
    "Reforma de la ley de alquileres",
    "Permitió ajustar los alquileres cada seis meses, en 2023. El DNU 70/2023 cambió esas reglas ese mismo año.",
  ),
  "27654": ley(
    "Ley de personas en situación de calle",
    "Derechos de quienes no tienen vivienda y de quienes están por perderla.",
  ),
  "27521": ley("Ley de talles", "Un único sistema de talles para la ropa, desde los 12 años."),
  "26160": ley(
    "Emergencia territorial indígena",
    "Frenó los desalojos de comunidades indígenas y ordenó relevar sus tierras. Un decreto terminó la emergencia en diciembre de 2024.",
  ),
  "25326": ley(
    "Ley de protección de datos personales",
    "Derecho a conocer y corregir los datos que otros guardan sobre vos.",
  ),
  "26522": ley("Ley de medios", "Regula la radio y la televisión."),
  "27078": ley("Ley Argentina Digital", "Regula internet, la telefonía y las telecomunicaciones."),

  "27610": ley(
    "Interrupción voluntaria del embarazo (IVE)",
    "Aborto legal hasta la semana 14 inclusive; después, por violación o riesgo para la vida o la salud.",
  ),
  "27611": ley("Ley de los Mil Días", "Acompañamiento durante el embarazo y los primeros años de vida."),
  "26657": ley("Ley de salud mental", "Derechos de las personas con padecimientos mentales y reglas de internación."),
  "26862": ley("Ley de fertilización asistida", "Cobertura de los tratamientos de reproducción asistida."),
  "26529": ley("Derechos del paciente", "Consentimiento informado, historia clínica y trato digno."),
  "26742": ley("Ley de muerte digna", "Derecho a rechazar tratamientos que prolonguen la agonía."),
  "27447": ley("Ley Justina", "Toda persona mayor de 18 es donante de órganos, salvo que diga lo contrario."),
  "27642": ley("Etiquetado frontal", "Sellos negros en alimentos con exceso de azúcar, sodio, grasas o calorías."),
  "27350": ley("Ley de cannabis medicinal", "Regula la investigación y el uso medicinal de la planta."),
  "27669": ley("Ley de la industria del cannabis", "Regula la producción de cannabis medicinal y cáñamo industrial."),
  "27674": ley("Ley de oncología pediátrica", "Protección para niñas, niños y adolescentes con cáncer y sus familias."),
  "27678": ley("Ley de cuidados paliativos", "Acceso a cuidados que alivian el dolor en enfermedades graves."),
  "27797": ley("Ley Nicolás", "Medidas para mejorar la calidad y la seguridad de la atención médica."),
  "27796": ley(
    "Emergencia pediátrica",
    "Declaró por un año, en 2025, la emergencia de la salud pediátrica y de las residencias médicas.",
  ),
  "27793": ley(
    "Emergencia en discapacidad",
    "Declaró la emergencia hasta el 31 de diciembre de 2026, con opción de prorrogarla un año.",
  ),
  "24901": ley(
    "Prestaciones por discapacidad",
    "Qué tratamientos y apoyos hay que cubrir a las personas con discapacidad.",
  ),
  "22431": ley(
    "Sistema de protección por discapacidad",
    "Certificado, salud, trabajo y transporte para personas con discapacidad.",
  ),
  "26687": ley("Ley antitabaco", "Prohíbe la publicidad del tabaco, con excepciones, y fumar en lugares cerrados."),
  "26588": ley("Ley celíaca", "Alimentos identificados sin gluten y cobertura para personas celíacas."),
  "25673": ley("Ley de salud sexual", "Creó el programa que entrega anticonceptivos gratis."),
  "23660": ley("Ley de obras sociales", "Cómo funcionan las obras sociales."),

  "1420": ley(
    "Ley 1420 de educación común",
    "Escuela primaria obligatoria y gratuita. La religión solo podía enseñarse fuera del horario de clase.",
  ),
  "26206": ley("Ley de Educación Nacional", "Organiza el sistema educativo e hizo obligatoria la secundaria."),
  "26150": ley("Educación Sexual Integral (ESI)", "Derecho a recibir educación sexual en todas las escuelas."),
  "26075": ley(
    "Ley de financiamiento educativo",
    "Fijó llegar al 6 % del PBI para educación, ciencia y tecnología en 2010.",
  ),
  "24521": ley("Ley de Educación Superior", "Organiza universidades e institutos terciarios."),
  "27795": ley(
    "Ley de financiamiento universitario",
    "Fondos para las universidades públicas y actualización de salarios docentes y no docentes.",
  ),

  "25675": ley("Ley General del Ambiente", "Principios básicos para cuidar el ambiente en todo el país."),
  "26331": ley("Ley de bosques", "Reglas mínimas para proteger los bosques nativos."),
  "26639": ley(
    "Ley de glaciares",
    "Protege los glaciares y el ambiente periglacial como reservas de agua. La ley 27.804 la modificó en 2026.",
  ),
  "27804": ley(
    "Reforma de la ley de glaciares",
    "Cada provincia define qué glaciares se protegen, según su función como reserva o fuente de agua.",
  ),
  "27520": ley("Ley de cambio climático", "Reglas mínimas para reducir emisiones y adaptarse al cambio climático."),
  "27592": ley("Ley Yolanda", "Capacitación ambiental para quienes trabajan en el Estado."),
  "14346": ley("Ley Sarmiento", "Castiga el maltrato animal, desde 1954."),

  "23492": ley(
    "Ley de Punto Final",
    "Dio 60 días para citar a los acusados por delitos de la dictadura; después, sus causas se cerraban. Fue anulada en 2003.",
  ),
  "23521": ley(
    "Ley de Obediencia Debida",
    "Dio por hecho que militares y policías de menor rango cumplían órdenes en la dictadura y no podían ser castigados. Fue anulada en 2003.",
  ),
  "25779": ley(
    "Nulidad de Punto Final y Obediencia Debida",
    "Declaró nulas esas dos leyes, que impedían juzgar delitos de la dictadura.",
  ),
  "23737": ley("Ley de drogas", "Delitos y penas por tenencia y tráfico de estupefacientes."),
  "24449": ley("Ley de tránsito", "Reglas para circular, licencias y seguridad vial."),
  "24660": ley("Ley de ejecución de la pena", "Cómo se cumplen las condenas de prisión."),
  "26364": ley("Ley contra la trata de personas", "Castiga la trata y asiste a sus víctimas."),
  "26842": ley(
    "Reforma de la ley de trata",
    "Aumentó las penas; el consentimiento de la víctima ya no exime de culpa.",
  ),
  "27372": ley("Ley de víctimas", "Derechos de las víctimas de delitos durante el proceso judicial."),
  "27401": ley("Responsabilidad penal de las empresas", "Las empresas responden por delitos de corrupción."),
  "27786": ley("Ley antimafias", "Herramientas para investigar y castigar a las organizaciones criminales."),
  "27801": ley(
    "Régimen penal juvenil",
    "Permite juzgar a adolescentes desde los 14 años, con penas de prisión de hasta 15 años.",
  ),
};

export interface LeyReciente extends LeyConocida {
  numero: string;
  fechaSancion: string;
  expediente: string;
  extracto: string;
  fuenteUrl: string;
}

export const LEYES_RECIENTES: LeyReciente[] = [
  {
    numero: "27843",
    fechaSancion: "2026-12-16",
    expediente: "102/26",
    nombre: "Reforma electoral de 2026",
    resumen:
      "Suspendió las PASO de 2027, impide ser candidato con condena en segunda instancia (Ficha Limpia) y deja como obligatorio solo el debate previo al balotaje.",
    extracto: "MENSAJE N° 110/26 Y PROYECTO DE LEY DE REFORMA ELECTORAL INTEGRAL.",
    fuenteUrl: "https://www.senado.gob.ar/parlamentario/comisiones/verExp/102.26/PE/PL",
  },
];

for (const l of LEYES_RECIENTES) LEYES_CONOCIDAS[l.numero] = { nombre: l.nombre, resumen: l.resumen };
