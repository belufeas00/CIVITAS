import { Propuesta as PropuestaDto } from "@civitas/shared";
import { Propuesta, PropuestaTema, PropuestaVersion, Tema } from "@prisma/client";

type PropuestaConRelaciones = Propuesta & {
  versiones: PropuestaVersion[];
  temas: (PropuestaTema & { tema: Tema })[];
};

export function mapPropuesta(p: PropuestaConRelaciones): PropuestaDto {
  return {
    id: p.id,
    titulo: p.titulo,
    descripcionResumida: p.descripcionResumida,
    partidoId: p.partidoId,
    temas: p.temas.map((pt) => ({ id: pt.tema.id, nombre: pt.tema.nombre, descripcion: pt.tema.descripcion })),
    versiones: p.versiones
      .slice()
      .sort((a, b) => a.version - b.version)
      .map((v) => ({
        id: v.id,
        version: v.version,
        descripcion: v.descripcion,
        fuente: v.fuente,
        fecha: v.fecha.toISOString(),
      })),
  };
}
