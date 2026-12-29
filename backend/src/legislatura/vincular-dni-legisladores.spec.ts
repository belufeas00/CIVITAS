import { dniPorCandidatura } from "./vincular-dni-legisladores.lib";

const menem = {
  nombreCompleto: "Menem, Martín",
  camara: "DIPUTADOS" as const,
  distrito: "LA RIOJA",
  mandatoHasta: new Date("2027-12-09T03:00:00Z"),
};
const candidatura = {
  nombreCompleto: "MENEM, MARTIN ALEXIS",
  cargo: "DIPUTADOS NACIONALES",
  anio: 2023,
  distrito: "LA RIOJA",
  dni: 1,
};

describe("DNI de un legislador a partir de su candidatura", () => {
  it("lo encuentra si coinciden apellido, nombres, provincia, cámara y elección", () => {
    expect(dniPorCandidatura(menem, [candidatura])).toBe(1);
  });

  it.each([
    ["otra provincia", { distrito: "SALTA" }],
    ["otra elección", { anio: 2021 }],
    ["otra cámara", { cargo: "SENADORES NACIONALES" }],
    ["otro nombre", { nombreCompleto: "MENEM, CARLOS" }],
    ["otro apellido", { nombreCompleto: "MENEM GOMEZ, MARTIN" }],
    ["sin DNI", { dni: null }],
  ])("no une con %s", (_caso, cambio) => {
    expect(dniPorCandidatura(menem, [{ ...candidatura, ...cambio }])).toBeNull();
  });

  it("no elige entre dos personas posibles, ni siquiera si una no tiene DNI", () => {
    const otra = { ...candidatura, nombreCompleto: "MENEM, MARTIN JOSE" };
    expect(dniPorCandidatura(menem, [candidatura, { ...otra, dni: 2 }])).toBeNull();
    expect(dniPorCandidatura(menem, [candidatura, { ...otra, dni: null }])).toBeNull();
  });

  it("entiende iniciales y las distintas formas de escribir el distrito", () => {
    const ritondo = { ...menem, nombreCompleto: "Ritondo, Cristian A.", distrito: "CIUDAD DE BUENOS AIRES" };
    const suya = { ...candidatura, nombreCompleto: "RITONDO, CRISTIAN ADRIAN", distrito: "CAPITAL FEDERAL" };
    expect(dniPorCandidatura(ritondo, [suya])).toBe(1);
  });
});
