import { conTildes } from "@civitas/shared";
import type { Ley } from "@prisma/client";
import { LEYES_CONOCIDAS } from "./leyes-conocidas";

const TILDES = new Map(
  (
    "régimen artículo artículos código códigos capítulo título número ámbito mínimo mínimos mínima máximo día días país " +
    "países crédito créditos público públicos jurídico jurídica económica económico energía eléctrica eléctrico " +
    "electrónica electrónico médica médico médicos clínica técnica científica científico tecnología tecnológico " +
    "histórico histórica turístico energética hidráulica marítimo marítima aéreo aérea aéreas vehículos índice interés " +
    "través según también categoría garantías política políticas básico orgánica orgánico símbolo simbólica patrón " +
    "jubilatoria pensión vigésimo décimo género éxito propósito tránsito depósito víctimas niñez cónsules fútbol " +
    "ejército policía ganadería minería pesquería economía economías autonomía soberanía ciudadanía bahía " +
    "prórroga ratificación exención próximo último últimos única único únicos tributaria común cámara cámaras párrafo millón tráfico ilícito recíproca frigorífico jardín " +
    "públicas ingeniería préstamo préstamos carácter históricos hormigón química petróleo índole jóvenes análisis"
  )
    .split(" ")
    .map((p) => [p.replace(/[áéíóú]/g, (v) => "aeiou"["áéíóú".indexOf(v)]), p]),
);

const LUGARES =
  "Buenos Aires|Catamarca|Chaco|Chubut|Córdoba|Corrientes|Entre Ríos|Formosa|Jujuy|La Pampa|La Rioja|Mendoza|Misiones|" +
  "Neuquén|Río Negro|Salta|Santiago del Estero|Tierra del Fuego|Tucumán|Mar del Plata|Rosario|Malvinas|Antártida|" +
  "Argentina|Bolivia|Brasil|Chile|Colombia|Costa Rica|Cuba|Ecuador|El Salvador|Guatemala|Honduras|México|Nicaragua|" +
  "Panamá|Paraguay|Perú|Uruguay|Venezuela|República Dominicana|Estados Unidos|Canadá|España|Francia|Italia|Alemania|" +
  "Austria|Suiza|Portugal|Polonia|Serbia|Croacia|Rumania|Hungría|Grecia|Turquía|Rusia|Ucrania|Reino Unido|Irlanda|" +
  "Bélgica|Suecia|Noruega|Finlandia|Dinamarca|Israel|Egipto|Marruecos|Túnez|Argelia|Sudáfrica|China|Japón|Corea|India|" +
  "Indonesia|Vietnam|Tailandia|Singapur|Australia|Nueva Zelandia|Emiratos Árabes Unidos|Qatar|Kuwait|Arabia Saudita|" +
  "Armenia|Azerbaiyán|Kazajstán|Países Bajos|Luxemburgo|Mercosur|Naciones Unidas|Unión Europea|" +
  "Basilea|Nairobi|Medellín|La Haya|Ginebra|Montevideo|Kioto|París|Mercado Común del Sur|Confederación Suiza|" +
  "Cámara Federal de Apelaciones|Código Procesal Penal Federal|Código Procesal Penal|" +
  "Poder Ejecutivo|Congreso de la Nación|Banco Central|Constitución Nacional|Código Penal|Código Civil|Nación";
const sinAcentos = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u0302]/g, "")
    .normalize("NFC")
    .toLowerCase();
const PROPIOS = new Map(LUGARES.split("|").map((l) => [sinAcentos(l), l]));
const PATRON_PROPIOS = new RegExp(
  `(?<!\\p{L})(${[...PROPIOS.keys()].sort((a, b) => b.length - a.length).join("|")})(?!\\p{L})`,
  "gu",
);
const ROMANO = /^(?=[IVXL]{2,}$)L?X{0,3}(IX|IV|V?I{0,3})$/;

const conMayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export function aOracion(texto: string): string {
  if (texto !== texto.toUpperCase()) return texto;
  const palabras = texto.replace(/\p{L}+/gu, (p) => (ROMANO.test(p) ? p : p.toLowerCase()));
  const conPropios = sinTildeSuelta(palabras).replace(PATRON_PROPIOS, (p) => PROPIOS.get(p)!);
  const conAcentos = conPropios.replace(/\p{L}+/gu, (p) => (/[áéíóúü]/.test(p) ? p : (TILDES.get(p) ?? conTildes(p))));
  return conMayuscula(
    conAcentos
      .replace(
        /(?<!\p{L})(república|provincia|ciudad) (argentina|autónoma)/giu,
        (_t, a: string, b: string) => `${conMayuscula(a)} ${conMayuscula(b)}`,
      )
      .replace(
        /(?<!\p{L})república(?= (de|del|popular|oriental|federativa|islámica|francesa|italiana|checa|eslovaca|helénica|árabe|federal)(?!\p{L}))/gu,
        "República",
      )
      .replace(
        /(?<!\p{L})(san|santa|santo) (\p{L}+)/gu,
        (_t, a: string, b: string) => `${conMayuscula(a)} ${conMayuscula(b)}`,
      )
      .replace(/(\p{L}{3,}) (\p{L}\.) (\p{L}{3,})/gu, (_t, ...p: string[]) =>
        p.slice(0, 3).map(conMayuscula).join(" "),
      ),
  );
}

function sinTildeSuelta(texto: string): string {
  return texto.replace(/[áéíóú]/g, (v) => "aeiou"["áéíóú".indexOf(v)]);
}

const VERBOS: [RegExp, string][] = [
  [/^(APRU[EÉ]B[AE]N?SE|APROBANDO)\b/, "APRUEBA"],
  [/^(DECL[AÁ]R[AE]N?SE|DECLARANDO)\b/, "DECLARA"],
  [/^(CR[EÉ][AE]N?SE|CREANDO)\b/, "CREA"],
  [/^(INSTIT[UÚ]Y[AE]N?SE|INSTITUYENDO)\b/, "INSTITUYE"],
  [/^(MODIF[IÍ](CA|QUE)N?SE|MODIFICANDO)\b/, "MODIFICA"],
  [/^(SUSTIT[UÚ]Y[AE]N?SE|SUSTITUYENDO)\b/, "SUSTITUYE"],
  [/^(ESTABL[EÉ](CE|ZCA)N?SE|ESTABLECIENDO)\b/, "ESTABLECE"],
  [/^(INCORP[OÓ]R[AE]N?SE|INCORPORANDO)\b/, "INCORPORA"],
  [/^(DER[OÓ]G(A|UE)N?SE|DEROGANDO)\b/, "DEROGA"],
  [/^(AUTOR[IÍ](ZA|CE)N?SE|AUTORIZANDO)\b/, "AUTORIZA"],
  [/^(PRORR[OÓ]G(A|UE)N?SE|PRORROGANDO)\b/, "PRORROGA"],
  [/^(TRANSFI[EÉ]R[AE]N?SE|TRANSFIRIENDO)\b/, "TRANSFIERE"],
  [/^(DISP[OÓ]N(E|GA)N?SE|DISPONIENDO)\b/, "DISPONE"],
  [/^(OT[OÓ]RG(A|UE)N?SE|OTORGANDO)\b/, "OTORGA"],
  [/^(CONC[EÉ]D[AE]N?SE|CONCEDIENDO)\b/, "CONCEDE"],
  [/^(DES[IÍ]GN[AE]N?SE|DESIGNANDO)\b/, "DESIGNA"],
  [/^(REG[UÚ]L[AE]N?SE|REGULANDO)\b/, "REGULA"],
  [/^(ORGAN[IÍ](ZA|CE)N?SE|ORGANIZANDO)\b/, "ORGANIZA"],
  [/^(SUSP[EÉ]ND[AE]N?SE|SUSPENDIENDO)\b/, "SUSPENDE"],
  [/^(F[IÍ]J[AE]N?SE|FIJANDO)\b/, "FIJA"],
  [/^(ACEPT[AE]N?SE|ACEPTANDO)\b/, "ACEPTA"],
  [/^(FAC[UÚ]LT[AE]N?SE|FACULTANDO)\b/, "FACULTA"],
  [/^(RATIF[IÍ](CA|QUE)N?SE|RATIFICANDO)\b/, "RATIFICA"],
  [/^AMPLIANDO\b/, "AMPLÍA"],
];
const ABREVIATURAS: [RegExp, string][] = [
  [/\bCDAD\./g, "CIUDAD"],
  [/\b(PROV|PCIA)\./g, "PROVINCIA"],
  [/\bREP\./g, "REPÚBLICA"],
  [/\bBS\. ?AS\./g, "BUENOS AIRES"],
  [/\bDCTO\./g, "DECRETO"],
  [/ Y S\/M\b/g, " Y SUS MODIFICATORIAS"],
];
const MAXIMO = 170;

const GENERICO =
  /^(DISPOSICIONES|APROBACI[OÓ]N|MODIFICACI[OÓ]N(ES)?|SU APROBACI[OÓ]N|SU MODIFICACI[OÓ]N|R[EÉ]GIMEN( LEGAL)?|CREACI[OÓ]N|OBJETO|AUTORIZACI[OÓ]N|CR[EÉ]ASE|LEY)\b[^A-ZÁÉÍÓÚ]*( GENERALES)?\.?$/;

function acortar(texto: string): string {
  if (texto.length <= MAXIMO) return texto;
  return `${texto.slice(0, texto.lastIndexOf(" ", MAXIMO)).replace(/[\s,;:(]+$/, "")}…`;
}

function redactar(texto: string): string {
  let t = ABREVIATURAS.reduce((x, [patron, largo]) => x.replace(patron, largo), texto.trim());
  t = t
    .replace(/ \(\d+\)/g, "")
    .replace(
      /[,.] ?(QUE CONSTA|QUE,? COMO ANEXO|EL QUE COMO ANEXO|SUSCRIP?T|CELEBRAD|FIRMAD|HECHO EN|ADOPTAD|EN LOS T[EÉ]RMINOS).*$/,
      "",
    )
    .replace(/ ([,.;:)])/g, "$1")
    .replace(/[\s.,;:-]+$/, "");
  for (const [patron, verbo] of VERBOS) t = t.replace(patron, verbo);
  return acortar(aOracion(t));
}

export function tituloDesdeExtracto(extracto: string): string | null {
  const m = extracto.toUpperCase().match(/PROYECTO DE LEY(?: EN REVISI[OÓ]N)?\s*[:,]?\s*(.+)$/s);
  if (!m) return null;
  const contenido = m[1]
    .replace(/\s+/g, " ")
    .replace(/\s*\(REF\..*$/, "")
    .replace(/^(QUE|POR (EL|LA) (CUAL|QUE)( SE)?|SOBRE|DE|DEL|DENOMINAD[OA]|RELATIVO A|ACERCA DE)\s+/, "")
    .replace(/^(LA|EL|LOS|LAS) /, (articulo) => (/^\S+ (LA|EL|LOS|LAS) /.test(m[1]) ? "" : articulo));
  const titulo = redactar(contenido);
  return titulo.length >= 8 ? titulo : null;
}

export function tituloDesdeTexto(texto: string): string | null {
  const oraciones = texto
    .toUpperCase()
    .replace(/[\u0080-\u009f]/g, "")
    .replace(/\s+/g, " ")
    .replace(/\.(?=\p{Lu}{4})/gu, ". ")
    .split(/(?<=\p{L}{4,}|\d)(?<!NROS|ARTS|INCS|SRES|PCIA)\. (?=\p{Lu})/u);
  const util = oraciones.find((o) => o.length > 30 && !/^(LA|EL OBJETO DE LA) PRESENTE LEY (ES|TIENE)$/.test(o));
  if (!util) return null;
  return redactar(
    util.replace(/^(LA PRESENTE LEY TIENE (POR|COMO) (OBJETO|FINALIDAD)|EL OBJETO DE LA PRESENTE LEY ES)\s+/, ""),
  );
}

type DatosTitulo = Pick<
  Ley,
  "tipoNorma" | "numeroNorma" | "tituloResumido" | "tituloSumario" | "textoResumido" | "extractoSenado"
>;

export function presentarLey(l: DatosTitulo): { titulo: string; resumen: string | null } {
  const conocida = l.tipoNorma === "Ley" ? LEYES_CONOCIDAS[l.numeroNorma] : undefined;
  if (conocida) return { titulo: conocida.nombre, resumen: conocida.resumen };

  const deExtracto = l.extractoSenado ? tituloDesdeExtracto(l.extractoSenado) : null;
  const deTexto = l.textoResumido ? tituloDesdeTexto(l.textoResumido) : null;
  const deInfoleg = [l.tituloSumario, l.tituloResumido]
    .filter((t): t is string => !!t && !GENERICO.test(t.toUpperCase()))
    .map(aOracion);
  const titulo = deExtracto ?? deTexto ?? (deInfoleg.join(": ") || `Ley ${l.numeroNorma}`);
  const inicio = (t: string) =>
    t
      .split(" ")
      .slice(0, 2)
      .join(" ")
      .toLowerCase()
      .replace(/[^\p{L} ]/gu, "");
  const resumen = deExtracto && deTexto && inicio(deExtracto) !== inicio(deTexto) ? deTexto : null;
  const tema = deInfoleg.length > 1 && titulo !== deInfoleg.join(": ") ? deInfoleg[1] : null;
  return { titulo, resumen: resumen ?? tema };
}
