import { CandidaturaResumen, Eleccion, formulasPresidenciales, nombreLegible, PartidoPolitico } from "@civitas/shared";
import { GANADORES_PRESIDENCIALES, gobiernoEnFecha } from "./gobiernos-historicos.lib";

const partido = (id: string): PartidoPolitico => ({
  id,
  nombre: id,
  siglas: null,
  colorHex: null,
  logoUrl: null,
  descripcion: null,
});

const presidente = (nombreCompleto: string, agrupacion: string): CandidaturaResumen => ({
  id: `${nombreCompleto}-${agrupacion}`,
  anio: 2003,
  cargo: "PRESIDENTE Y VICEPRESIDENTE",
  distrito: "DISTRITO ÚNICO",
  subcategoria: "PRESIDENTE",
  posicion: 1,
  agrupacion,
  nombreCompleto,
  legisladorId: null,
  candidatoId: null,
});

describe("línea de tiempo", () => {
  it("pasa los nombres oficiales a un formato legible", () => {
    expect(nombreLegible("ALFONSÍN, RAÚL RICARDO")).toBe("Raúl Ricardo Alfonsín");
    expect(nombreLegible("DE LA RUA, FERNANDO")).toBe("Fernando de la Rúa");
  });

  it("pone primero la fórmula ganadora, con el nombre de lista de ese año, y no repite candidatos", () => {
    const eleccion = {
      partidoGanador: partido("fdt"),
      ganador: {
        presidente: "Néstor Kirchner",
        vicepresidente: "",
        balotaje: false,
        alianza: "Frente para la Victoria",
      },
    } as Eleccion;
    const menem = "MENEM, CARLOS SAÚL";
    const formulas = formulasPresidenciales(eleccion, {
      eleccionId: "e",
      anio: 2003,
      partidos: [
        { agrupacionNombre: "A", partido: null, candidaturas: [presidente(menem, "FRENTE POR LA LEALTAD")] },
        { agrupacionNombre: "B", partido: null, candidaturas: [presidente(menem, "OTRA LISTA")] },
        {
          agrupacionNombre: "Frente para la Victoria",
          partido: null,
          candidaturas: [presidente("KIRCHNER, NÉSTOR CARLOS", "FRENTE PARA LA VICTORIA")],
        },
      ],
    });
    expect(formulas.map((f) => [f.presidente, f.agrupacion, f.gano])).toEqual([
      ["Néstor Carlos Kirchner", "Frente para la Victoria", true],
      ["Carlos Saúl Menem", "Frente por la Lealtad", false],
    ]);
  });

  it("reconoce al ganador aunque la boleta oficial traiga otro apellido", () => {
    const eleccion = {
      ganador: { presidente: "Cristina Fernández de Kirchner", vicepresidente: "", balotaje: false, alianza: "FPV" },
    } as Eleccion;
    const [primera, segunda] = formulasPresidenciales(eleccion, {
      eleccionId: "e",
      anio: 2011,
      partidos: [
        { agrupacionNombre: "A", partido: null, candidaturas: [presidente("ALFONSÍN, RICARDO LUIS", "UDESO")] },
        { agrupacionNombre: "B", partido: null, candidaturas: [presidente("FERNÁNDEZ, CRISTINA ELISABET", "FPV")] },
      ],
    });
    expect([primera.gano, segunda.gano]).toEqual([true, false]);
  });

  it("quien gana una presidencial es quien gobierna después de asumir", () => {
    for (const [anio, g] of Object.entries(GANADORES_PRESIDENCIALES)) {
      expect(gobiernoEnFecha(new Date(`${Number(anio) + 1}-01-15`))?.presidente).toBe(g.presidente);
    }
    expect(gobiernoEnFecha(new Date("1983-10-30"))).toBeNull();
    expect(gobiernoEnFecha(new Date("2003-04-27"))?.presidente).toBe("Eduardo Duhalde");
  });
});
