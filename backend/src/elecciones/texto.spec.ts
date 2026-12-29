import { colorDeTextoSobre, nombreDistrito, nombreLegible, tituloDesdeMayusculas } from "@civitas/shared";

describe("textos legibles", () => {
  it.each([
    ["ALFONSÍN, RAÚL RICARDO", "Raúl Ricardo Alfonsín"],
    ["DE LA RUA, FERNANDO", "Fernando de la Rúa"],
    ["ABDALA DE MATARAZZO Norma Amanda", "Norma Amanda Abdala de Matarazzo"],
    ["Karina Elizabeth Milei", "Karina Elizabeth Milei"],
    ["Del PLÁ Romina", "Romina Del Plá"],
    ["MASSA, SERGIO TOMAS", "Sergio Tomás Massa"],
    ["NUÑEZ José Carlos", "José Carlos Núñez"],
    ["MARTINEZ, JULIO C.", "Julio C. Martínez"],
  ])("nombreLegible(%s)", (oficial, esperado) => expect(nombreLegible(oficial)).toBe(esperado));

  it.each([
    ["S DEL ESTERO", "Santiago del Estero"],
    ["C.A.B.A.", "Ciudad de Buenos Aires"],
    ["CIUDAD AUTóNOMA DE BUENOS AIRES", "Ciudad de Buenos Aires"],
    ["BUENOS AIRES", "Buenos Aires"],
    ["Rio Negro", "Río Negro"],
    ["TIERRA DEL FUEGO, ANTÁRTIDA E ISLAS DEL ATLÁNTICO SUR", "Tierra del Fuego"],
  ])("nombreDistrito(%s)", (oficial, esperado) => expect(nombreDistrito(oficial)).toBe(esperado));

  it("agrega las tildes que faltan y respeta las que ya están", () => {
    expect(tituloDesdeMayusculas("Union por la Patria")).toBe("Unión por la Patria");
    expect(tituloDesdeMayusculas("UNION CIVICA RADICAL")).toBe("Unión Cívica Radical");
    expect(tituloDesdeMayusculas("Gomez, José")).toBe("Gomez, José");
    expect(tituloDesdeMayusculas("PENA")).toBe("Pena");
  });

  it("conserva las siglas", () => {
    expect(tituloDesdeMayusculas("UCR - UNIÓN CÍVICA RADICAL")).toBe("UCR - Unión Cívica Radical");
    expect(tituloDesdeMayusculas("PRO")).toBe("PRO");
    expect(tituloDesdeMayusculas("CRISTINA E. FERNÁNDEZ Y OTRO")).toBe("Cristina E. Fernández y Otro");
  });

  it("elige un color de texto que se lea sobre el del partido", () => {
    expect(colorDeTextoSobre("#FFD200")).toBe("#1c1c28");
    expect(colorDeTextoSobre("#4338ca")).toBe("#ffffff");
  });
});
