import { coincide, palabrasBuscadas } from "@civitas/shared";
import { numerosConocidos } from "./buscar-leyes";
import { presentarLey, tituloDesdeExtracto, tituloDesdeTexto } from "./titulo-ley";

const ley = {
  tipoNorma: "Ley",
  numeroNorma: "27822",
  tituloSumario: "JUSTICIA",
  tituloResumido: "DISPOSICIONES",
  textoResumido: null,
  extractoSenado: null,
};

describe("título de una ley", () => {
  it("usa el nombre con el que se la conoce", () => {
    expect(presentarLey({ ...ley, numeroNorma: "27742" }).titulo).toBe("Ley Bases");
    expect(presentarLey({ ...ley, tipoNorma: "Decreto/Ley", numeroNorma: "27742" }).titulo).not.toBe("Ley Bases");
  });

  it.each([
    [
      "MENSAJE Nº 98/22 Y PROYECTO DE LEY QUE APRUEBA EL TRATADO DE EXTRADICIÓN CON LA REPÚBLICA DE POLONIA.",
      "Aprueba el tratado de extradición con la República de Polonia",
    ],
    [
      "PROYECTO DE LEY EN REVISION DECLARANDO CAPITAL NACIONAL DEL TRIATLON A LA CDAD. DE LA PAZ, PROV. DE ENTRE RIOS.",
      "Declara capital nacional del triatlon a la ciudad de la paz, provincia de Entre Ríos",
    ],
    ["ABAD: REPRODUCE PROYECTO DE LEY QUE CREA UNA NUEVA SALA. (REF. S. 1064/24)", "Crea una nueva sala"],
  ])("resume el extracto del Senado: %s", (extracto, esperado) => expect(tituloDesdeExtracto(extracto)).toBe(esperado));

  it("no usa como título una nota de trámite", () => {
    expect(tituloDesdeExtracto("SECRETARIA PARLAMENTARIA: COMUNICA FE DE ERRATAS.")).toBeNull();
  });

  it("toma del texto de Infoleg la oración que dice qué hace", () => {
    expect(
      tituloDesdeTexto("DISPOSICIONES GENERALES. CREASE EL PROGRAMA NACIONAL DE SALUD ESCOLAR, QUE CONSTA DE 3 ART."),
    ).toBe("Crea el programa nacional de salud escolar");
  });

  it("si no hay nada mejor, muestra los títulos de Infoleg", () => {
    expect(presentarLey(ley)).toEqual({ titulo: "Justicia", resumen: null });
  });
});

describe("búsqueda de leyes", () => {
  it("encuentra una ley por su nombre común o por su número con puntos", () => {
    expect(numerosConocidos(palabrasBuscadas("ley bases"))).toEqual(["27742"]);
    expect(numerosConocidos(palabrasBuscadas("27.742"))).toEqual(["27742"]);
    expect(numerosConocidos(palabrasBuscadas("aborto"))).toEqual(["27610"]);
  });

  it("ignora tildes y busca desde el comienzo de cada palabra", () => {
    expect(coincide("Régimen de jubilaciones", palabrasBuscadas("regimen jubil"))).toBe(true);
    expect(coincide("Régimen de jubilaciones", palabrasBuscadas("ilacion"))).toBe(false);
  });
});
