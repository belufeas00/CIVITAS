import { readFileSync } from "fs";
import { join } from "path";
import { parsearSemana } from "./importar-agenda-senado.lib";

const html = readFileSync(join(__dirname, "../../test/fixtures/senado-agenda-2026-12-16.html"), "utf8");
const comisiones = [
  { clave: "acuerdos", nombre: "Comisión de Acuerdos" },
  { clave: "tramite", nombre: "Comisión Bicameral Permanente de Trámite Legislativo" },
];
const evento = (id: number, titulo: string) =>
  `<div class="mods agendaCulturales off cul" id="${id}" data-type="cul"><p><span class="textReg16_blueTit2"> ${titulo}</span></p></div>`;
const semana = (eventosDelMiercoles: string) =>
  ["Lunes 28 de diciembre", "Martes 29 de diciembre", "Mi&eacute;rcoles 30 de diciembre", "Jueves 31 de diciembre"]
    .concat("Viernes 01 de enero", "S&aacute;bado 02 de enero", "Domingo 03 de enero")
    .map(
      (d) =>
        `<div class="mods agendaOtras off cam" id="ac0" data-type="cam"><p><span class="textReg16_blueTit2">${d}</span></p></div>` +
        (d.includes("30") ? eventosDelMiercoles : ""),
    )
    .join("");

describe("agenda del Senado", () => {
  it("lee una semana real, sin visitas guiadas ni actos", () => {
    const { dias, actividades } = parsearSemana(html, "2026-12-16", comisiones);
    expect([dias[0], dias[6]]).toEqual(["2026-12-14", "2026-12-20"]);
    expect(actividades.map((a) => [a.fecha, a.hora, a.tipo, a.titulo, a.organismo])).toEqual([
      [
        "2026-12-15",
        "16:00",
        "REUNION_COMISION",
        "Reunión de la Comisión Bicameral Permanente de Trámite Legislativo - Ley 26.122",
        "tramite",
      ],
      ["2026-12-17", "11:00", "SESION_LEGISLATIVA", "Sesión extraordinaria", "senado"],
      ["2026-12-18", "10:00", "REUNION_COMISION", "Audiencia pública de la Comisión de Acuerdos", "acuerdos"],
    ]);
  });

  it("ubica los miércoles (que vienen con acento codificado) y el cambio de año", () => {
    const { dias, actividades } = parsearSemana(semana(evento(1, "14:30 h - Sesión especial")), "2026-12-28", []);
    expect(dias).toEqual(expect.arrayContaining(["2026-12-31", "2027-01-01"]));
    expect(actividades[0]).toMatchObject({ clave: "senado-agenda-1", fecha: "2026-12-30", hora: "14:30" });
  });

  it("marca las suspendidas al principio del título", () => {
    const { actividades } = parsearSemana(
      semana(evento(1, "11:00 h - SUSPENDIDA - Sesión especial")),
      "2026-12-28",
      [],
    );
    expect(actividades[0].titulo).toBe("Suspendida: Sesión especial");
  });

  it("avisa si la página cambió de formato, en vez de devolver una semana vacía", () => {
    expect(() => parsearSemana("<html></html>", "2026-12-28", [])).toThrow("cambió de formato");
  });
});
