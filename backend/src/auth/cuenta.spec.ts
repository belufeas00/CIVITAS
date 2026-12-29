import { problemaPerfil, problemaRegistro, requisitosClave } from "@civitas/shared";

const EMAIL = "Ana.Paz@ejemplo.com ";
const registro = (clave: string, repetida = clave, email = EMAIL) => problemaRegistro(email, clave, repetida);

describe("reglas de la cuenta", () => {
  it("acepta una clave con letras y números, y frases largas con espacios", () => {
    expect(registro("mate4amargo")).toBeNull();
    expect(registro("tres tristes tigres 3")).toBeNull();
    expect(registro("ñandúes7")).toBeNull();
  });

  it("explica qué falta", () => {
    expect(registro("mate4")).toContain("al menos 8 caracteres");
    expect(registro("mateamargo")).toContain("letras y números");
    expect(registro("1234567890")).toContain("letras y números");
    for (const facil of ["password1", "Contraseña123", "Argentina2026!", "qwerty12345", "ana.paz2026"]) {
      expect(registro(facil)).toContain("fácil de adivinar");
    }
    expect(registro("mate4amargo", "mate4amarga")).toBe("Las dos contraseñas no son iguales.");
    expect(requisitosClave("").every((r) => !r.cumple)).toBe(true);
  });

  it("rechaza emails incompletos", () => {
    for (const mal of ["", "ana", "ana@", "ana@ejemplo", "ana paz@ejemplo.com"]) {
      expect(registro("mate4amargo", undefined, mal)).toContain("Revisá el email");
    }
  });

  it("valida nombre y edad sin dejar afuera nombres reales", () => {
    const hoy = new Date(2027, 1, 1);
    for (const nombre of ["Ñandú", "Jean-Luc", "D'Angelo", "Mª José", "Łukasz", "José".normalize("NFD")]) {
      expect(problemaPerfil({ nombre })).toBeNull();
    }
    expect(problemaPerfil({ nombre: "4na" })).toContain("solo puede tener letras");
    expect(problemaPerfil({ anioNacimiento: 2014 }, hoy)).toBeNull();
    expect(problemaPerfil({ anioNacimiento: 2015 }, hoy)).toContain("13 años");
    expect(problemaPerfil({ anioNacimiento: NaN }, hoy)).toContain("cuatro cifras");
    expect(problemaPerfil({})).toBeNull();
  });
});
