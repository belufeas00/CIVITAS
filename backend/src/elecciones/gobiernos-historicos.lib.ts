export interface GanadorPresidencial {
  partido: string;
  alianza?: string;
  presidente: string;
  vicepresidente: string;
  balotaje: boolean;
}

export const GANADORES_PRESIDENCIALES: Record<number, GanadorPresidencial> = {
  1983: {
    partido: "Unión Cívica Radical",
    presidente: "Raúl Alfonsín",
    vicepresidente: "Víctor Martínez",
    balotaje: false,
  },
  1989: {
    partido: "Partido Justicialista",
    alianza: "Frente Justicialista de Unión Popular",
    presidente: "Carlos Menem",
    vicepresidente: "Eduardo Duhalde",
    balotaje: false,
  },
  1995: {
    partido: "Partido Justicialista",
    presidente: "Carlos Menem",
    vicepresidente: "Carlos Ruckauf",
    balotaje: false,
  },
  1999: {
    partido: "Unión Cívica Radical",
    alianza: "Alianza para el Trabajo, la Justicia y la Educación",
    presidente: "Fernando de la Rúa",
    vicepresidente: "Carlos Álvarez",
    balotaje: false,
  },
  2003: {
    partido: "Frente de Todos",
    alianza: "Frente para la Victoria",
    presidente: "Néstor Kirchner",
    vicepresidente: "Daniel Scioli",
    balotaje: false,
  },
  2007: {
    partido: "Frente de Todos",
    alianza: "Frente para la Victoria",
    presidente: "Cristina Fernández de Kirchner",
    vicepresidente: "Julio Cobos",
    balotaje: false,
  },
  2011: {
    partido: "Frente de Todos",
    alianza: "Frente para la Victoria",
    presidente: "Cristina Fernández de Kirchner",
    vicepresidente: "Amado Boudou",
    balotaje: false,
  },
  2015: {
    partido: "Propuesta Republicana",
    alianza: "Cambiemos",
    presidente: "Mauricio Macri",
    vicepresidente: "Gabriela Michetti",
    balotaje: true,
  },
  2019: {
    partido: "Frente de Todos",
    presidente: "Alberto Fernández",
    vicepresidente: "Cristina Fernández de Kirchner",
    balotaje: false,
  },
  2023: {
    partido: "La Libertad Avanza",
    presidente: "Javier Milei",
    vicepresidente: "Victoria Villarruel",
    balotaje: true,
  },
};

interface PeriodoGobierno {
  desde: string;
  hasta: string | null;
  partido: string;
  presidente: string;
}

const GOBIERNOS: PeriodoGobierno[] = [
  { desde: "1983-12-10", hasta: "1989-07-08", partido: "Unión Cívica Radical", presidente: "Raúl Alfonsín" },
  { desde: "1989-07-08", hasta: "1999-12-10", partido: "Partido Justicialista", presidente: "Carlos Menem" },
  { desde: "1999-12-10", hasta: "2001-12-21", partido: "Unión Cívica Radical", presidente: "Fernando de la Rúa" },
  { desde: "2001-12-21", hasta: "2003-05-25", partido: "Partido Justicialista", presidente: "Eduardo Duhalde" },
  { desde: "2003-05-25", hasta: "2007-12-10", partido: "Frente de Todos", presidente: "Néstor Kirchner" },
  {
    desde: "2007-12-10",
    hasta: "2015-12-10",
    partido: "Frente de Todos",
    presidente: "Cristina Fernández de Kirchner",
  },
  { desde: "2015-12-10", hasta: "2019-12-10", partido: "Propuesta Republicana", presidente: "Mauricio Macri" },
  { desde: "2019-12-10", hasta: "2023-12-10", partido: "Frente de Todos", presidente: "Alberto Fernández" },
  { desde: "2023-12-10", hasta: null, partido: "La Libertad Avanza", presidente: "Javier Milei" },
];

export function gobiernoEnFecha(fecha: Date): { partido: string; presidente: string } | null {
  const tiempo = fecha.getTime();
  return (
    GOBIERNOS.find(
      (g) => tiempo >= new Date(g.desde).getTime() && (!g.hasta || tiempo < new Date(g.hasta).getTime()),
    ) ?? null
  );
}

export function partidoOficialistaEnFecha(fecha: Date): string | null {
  return gobiernoEnFecha(fecha)?.partido ?? null;
}
