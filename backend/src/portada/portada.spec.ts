import { cuantoFalta, fechaLarga } from "@civitas/shared";
import { INFORMATE, NOVEDADES } from "./portada.datos";
import { armarPortada } from "./portada.lib";

const dia = (d: string) => new Date(`${d}T15:00:00Z`);
const ids = (d: string) => armarPortada(dia(d), null).novedades.map((n) => n.id);
const sesion = {
  fecha: new Date("2027-03-04T17:00:00Z"),
  conHora: true,
  titulo: "Sesión pública especial",
  descripcion: "Temario: ley X.",
  fuenteDescripcion: "Agenda oficial del Senado de la Nación",
  fuenteUrl: "https://www.senado.gob.ar/",
};

describe("portada", () => {
  it("la fecha nacional es el cuarto domingo de octubre", () => {
    expect(fechaLarga(NOVEDADES[0].fecha!)).toBe("Domingo 24 de octubre de 2027");
    expect(Math.ceil(24 / 7)).toBe(4);
  });

  it("muestra la próxima provincia y descarta las que ya votaron", () => {
    const de = (d: string) => armarPortada(dia(d), null).novedades.find((n) => n.id === "elecciones-provinciales");
    expect(de("2027-02-14")?.titulo).toBe("Vota Neuquén");
    expect(de("2027-02-15")?.titulo).toBe("Vota Chubut");
    expect(de("2027-02-15")?.fechas).toHaveLength(5);
    expect(de("2027-06-14")).toBeUndefined();
  });

  it("el día de la elección todavía se muestra y al siguiente no", () => {
    expect(ids("2027-10-24")).toContain("eleccion-nacional");
    expect(ids("2027-10-25")).not.toContain("eleccion-nacional");
    expect(armarPortada(new Date("2027-10-25T02:00:00Z"), null).novedades[0].id).toBe("eleccion-nacional");
  });

  it("no inventa fecha para el Congreso si no hay sesión, y usa la real si hay", () => {
    const congreso = (s: typeof sesion | null) =>
      armarPortada(dia("2027-03-01"), s).novedades.find((n) => n.id === "congreso");
    expect(congreso(null)?.fecha).toBeNull();
    expect(congreso(sesion)).toMatchObject({ fecha: "2027-03-04", resumen: "Empieza a las 14:00." });
  });

  it("cuenta los días", () => {
    const hoy = new Date(2027, 9, 23, 22);
    expect(cuantoFalta("2027-10-24", hoy)).toBe("Falta 1 día");
    expect(cuantoFalta("2027-10-23", hoy)).toBe("Es hoy");
    expect(cuantoFalta("2027-10-30", hoy)).toBe("Faltan 7 días");
  });

  it("todo enlace es https y cada ficha de Informate tiene páginas oficiales", () => {
    const fichas = [...NOVEDADES, ...INFORMATE];
    const urls = fichas.flatMap((f) => [...f.oficiales, ...f.fechas.map((x) => x.fuente)]).map((e) => e.url);
    expect(urls.filter((u) => !u.startsWith("https://"))).toEqual([]);
    expect(INFORMATE.filter((f) => f.oficiales.length === 0)).toEqual([]);
  });
});
