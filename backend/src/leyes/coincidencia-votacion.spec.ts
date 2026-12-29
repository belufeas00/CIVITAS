import { crearComparador, elegirVotacion, VotacionCandidata } from "./coincidencia-votacion";

describe("elegirVotacion", () => {
  const votacion = (id: string, titulo: string, datos: Partial<VotacionCandidata> = {}): VotacionCandidata => ({
    id,
    titulo,
    resultado: "AFIRMATIVO",
    fecha: new Date(2010, 10, 24),
    hora: null,
    referencias: [],
    ...datos,
  });
  const saludMental = votacion("salud", "PROYECTO DE LEY SOBRE LEY NACIONAL DE SALUD MENTAL . (EN GENERAL)");
  const prepagas = votacion("prepagas", "PROYECTO DE LEY MARCO REGULATORIO PARA LA MEDICINA PREPAGA . (EN GENERAL)");
  const comunes = Array.from({ length: 40 }, () => "PROYECTO DE LEY NACIONAL. (EN GENERAL Y EN PARTICULAR)");
  const comparar = crearComparador([...comunes, saludMental.titulo, prepagas.titulo]);
  const elegir = (texto: string, referencias: string[], candidatas: VotacionCandidata[]) =>
    elegirVotacion(comparar, { texto, referencias }, candidatas);

  it("elige el acta que enlaza el expediente, aunque el título no diga nada", () => {
    const varios = votacion("varios", "Temas Varios Expedientes (EN GENERAL)", {
      referencias: ["CD-1/10", "CD-60/09"],
    });
    expect(elegir("LEY DE SALUD MENTAL", ["CD-60/09"], [saludMental, varios])).toEqual({
      id: "varios",
      confirmada: true,
    });
  });

  it("no confunde el mismo número con otro origen", () => {
    const otra = votacion("otra", "Temas Varios Expedientes (EN GENERAL)", { referencias: ["S-60/09"] });
    expect(elegir("LEY DE SALUD MENTAL", ["CD-60/09"], [otra])).toBeNull();
  });

  it("ignora las votaciones canceladas o rechazadas y prefiere la votación en general", () => {
    const referencias = ["CD-60/09"];
    const cancelada = votacion("cancelada", "TEMA (EN GENERAL)", { referencias, resultado: "CANCELADA LEV.VOT." });
    const articulo = votacion("articulo", "TEMA (EN PARTICULAR)", { referencias });
    const general = votacion("general", "TEMA (EN GENERAL)", { referencias });
    expect(elegir("TEMA", referencias, [cancelada, articulo, general])?.id).toBe("general");
  });

  it("si se votó dos veces lo mismo, vale la última", () => {
    const referencias = ["OD-1229/2012"];
    const primera = votacion("primera", "TEMA (EN GENERAL)", { referencias, hora: "19:16" });
    const segunda = votacion("segunda", "TEMA (EN GENERAL)", { referencias, hora: "19:19" });
    expect(elegir("TEMA", referencias, [primera, segunda])?.id).toBe("segunda");
  });

  it("descarta por título un acta que enlaza otros expedientes", () => {
    const ajena = { ...saludMental, referencias: ["CD-99/09"] };
    expect(elegir("LEY NACIONAL DE SALUD MENTAL", ["CD-60/09"], [ajena])).toBeNull();
  });

  it("compara el título solo si el acta no enlaza expedientes", () => {
    const candidatas = [prepagas, saludMental];
    expect(elegir("LEY SOBRE SALUD MENTAL", [], candidatas)).toEqual({ id: "salud", confirmada: true });
    expect(elegir("LEY DE MEDICINA PREPAGA", [], candidatas)).toEqual({ id: "prepagas", confirmada: false });
    expect(elegir("LEY QUE AUTORIZA A LA PRESIDENTA A AUSENTARSE DEL PAIS", [], candidatas)).toBeNull();
  });
});
