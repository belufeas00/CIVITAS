import { buscarPersonas, type PersonaIndexada } from "./personas.lib";

const persona = (nombre: string, peso = 1): PersonaIndexada => ({
  tipo: "persona",
  id: nombre,
  nombre,
  detalle: "",
  conTrayectoria: false,
  peso,
});

describe("buscarPersonas", () => {
  const personas = [persona("Ricardo Luis Alfonsín"), persona("Raúl Alfonsín", 5), persona("Luisa Ricardi")];
  const nombres = (q: string) => buscarPersonas(personas, q).map((p) => p.nombre);

  it("ignora tildes y mayúsculas, y pone primero a quien tiene más datos", () => {
    expect(nombres("alfonsin")).toEqual(["Raúl Alfonsín", "Ricardo Luis Alfonsín"]);
  });

  it("acepta el apellido adelante y palabras incompletas", () => {
    expect(nombres("ALFONSÍN, ric")).toEqual(["Ricardo Luis Alfonsín"]);
  });

  it("no encuentra letras del medio de una palabra", () => {
    expect(nombres("fonsin")).toEqual([]);
  });
});
