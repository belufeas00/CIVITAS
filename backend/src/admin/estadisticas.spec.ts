import { rangoDeEdad } from "@civitas/shared";
import {
  cuadroPorPersona,
  cuadroProvincias,
  grupoProvincia,
  gruposDeRespuestas,
  gruposVisibles,
} from "./estadisticas.lib";

describe("estadísticas anónimas", () => {
  it("ubica cada edad en su rango", () => {
    const en2026 = new Date("2026-06-01T12:00:00Z");
    expect([2002, 2001, 1992, 1991, 1977, 1976, 1962, 1961].map((a) => rangoDeEdad(a, en2026))).toEqual([
      "Hasta 24",
      "25 a 34",
      "25 a 34",
      "35 a 49",
      "35 a 49",
      "50 a 64",
      "50 a 64",
      "65 o más",
    ]);
  });

  it("no muestra grupos con menos de 5 personas", () => {
    expect(gruposVisibles([1, 1, 1, 1, 0])).toEqual({ total: false, rangos: [false, false, false, false, false] });
    expect(gruposVisibles([5, 8, 3, 2, 0]).rangos).toEqual([true, true, false, false, false]);
  });

  it("si un solo grupo chico queda oculto, oculta otro para que no salga por resta", () => {
    expect(gruposVisibles([10, 6, 2, 0, 9]).rangos).toEqual([true, false, false, false, true]);
    expect(gruposVisibles([10, 6, 0, 0, 9]).rangos).toEqual([true, true, false, false, true]);
  });

  it("calcula porcentajes por grupo sin revelar los ocultos", () => {
    const { filas } = cuadroPorPersona(
      [{ nombre: "Salud", valores: Array(4).fill({ rango: "Hasta 24", valor: 100 }) }],
      [5, 0, 5, 0, 0],
    );
    expect(filas).toEqual([{ nombre: "Salud", total: 40, porRango: [80, null, 0, null, null] }]);
  });

  it("reparte las respuestas de una pregunta y deja vacío el grupo que no se muestra", () => {
    const respuestas = [
      ...Array(3).fill({ grupo: "25 a 34", opcionId: "si" }),
      ...Array(2).fill({ grupo: "25 a 34", opcionId: "no" }),
    ];
    const grupos = gruposDeRespuestas(["no", "si"], respuestas);
    expect(grupos[0]).toEqual({ grupo: "Todas las edades", personas: 5, porcentajes: [40, 60] });
    expect(grupos[1]).toEqual({ grupo: "Hasta 24", personas: null, porcentajes: [] });
    expect(grupos[2]).toEqual({ grupo: "25 a 34", personas: 5, porcentajes: [40, 60] });
  });

  it("por provincia: muestra las que tienen 5 personas y junta a las demás sin nombrarlas", () => {
    const gente = (provincia: string, cuantas: number, conTest: number, temas: string[]) =>
      Array.from({ length: cuantas }, (_, i) => ({ provincia, terminoTest: i < conTest, temas }));
    const { filas, ocultas } = cuadroProvincias([
      ...gente("Salta", 6, 5, ["Salud"]),
      ...gente("Chaco", 9, 2, []),
      ...gente("Jujuy", 4, 4, ["Salud"]),
      ...gente("Chubut", 3, 0, []),
    ]);
    expect(filas).toEqual([
      { nombre: "Chaco", personas: 9, terminaronTest: null, temaPrincipal: null },
      { nombre: "Salta", personas: 6, terminaronTest: 5, temaPrincipal: { nombre: "Salud", porcentaje: 100 } },
    ]);
    expect(ocultas).toBe(7);
  });

  it("por provincia: si queda una sola persona oculta, oculta también otra provincia", () => {
    const de = (provincia: string, n: number) => Array(n).fill({ provincia, terminoTest: false, temas: [] });
    const { filas, ocultas } = cuadroProvincias([...de("Salta", 6), ...de("Chaco", 9), ...de("Jujuy", 1)]);
    expect(filas.map((f) => f.nombre)).toEqual(["Chaco"]);
    expect(ocultas).toBe(7);
  });

  it("lo que se escribió a mano antes de la lista cuenta como sin provincia", () => {
    expect([null, "zona sur", "Salta"].map(grupoProvincia)).toEqual([
      "Sin provincia cargada",
      "Sin provincia cargada",
      "Salta",
    ]);
  });
});
