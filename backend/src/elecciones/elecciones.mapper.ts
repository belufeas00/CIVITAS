import {
  Candidato as CandidatoDto,
  CandidatoEnEleccion,
  CandidaturasPorDistrito,
  CandidaturasPorEleccion,
  Eleccion as EleccionDto,
} from "@civitas/shared";
import {
  Candidato,
  Candidatura,
  CandidatoEleccion,
  Cargo,
  Eleccion,
  Legislador,
  PartidoPolitico,
} from "@prisma/client";
import { GANADORES_PRESIDENCIALES, gobiernoEnFecha } from "./gobiernos-historicos.lib";
import { mapCandidaturaResumen, mapPartido } from "../partidos/partidos.mapper";

export function mapEleccion(
  e: Eleccion & { _count: { candidatos: number } },
  partidoPorNombre?: Map<string, PartidoPolitico>,
): EleccionDto {
  const ganador = e.tipo === "PRESIDENCIAL" ? GANADORES_PRESIDENCIALES[e.anio] : undefined;
  const partidoGanador = ganador && partidoPorNombre ? (partidoPorNombre.get(ganador.partido) ?? null) : null;
  const gobierno = gobiernoEnFecha(e.fecha);
  const partidoGobierno = gobierno && partidoPorNombre?.get(gobierno.partido);
  return {
    id: e.id,
    nombre: e.nombre,
    pais: e.pais,
    anio: e.anio,
    tipo: e.tipo,
    fecha: e.fecha.toISOString(),
    partidoGanador: partidoGanador ? mapPartido(partidoGanador) : null,
    ganador: ganador
      ? {
          presidente: ganador.presidente,
          vicepresidente: ganador.vicepresidente,
          balotaje: ganador.balotaje,
          alianza: ganador.alianza ?? ganador.partido,
        }
      : null,
    gobernaba: gobierno
      ? { presidente: gobierno.presidente, partido: partidoGobierno ? mapPartido(partidoGobierno) : null }
      : null,
    conPropuestas: e._count.candidatos > 0,
  };
}

export function mapCandidato(
  c: Candidato & { partido: PartidoPolitico; legislador?: Legislador | null },
): CandidatoDto {
  return {
    id: c.id,
    nombre: c.nombre,
    apellido: c.apellido,
    biografia: c.biografia,
    fotoUrl: c.fotoUrl,
    companeroFormula: c.companeroFormula,
    companeroFormulaBiografia: c.companeroFormulaBiografia,
    partido: {
      id: c.partido.id,
      nombre: c.partido.nombre,
      siglas: c.partido.siglas,
      colorHex: c.partido.colorHex,
      logoUrl: c.partido.logoUrl,
      descripcion: c.partido.descripcion,
    },
    legisladorId: c.legislador?.id ?? null,
  };
}

type CandidatoEleccionConRelaciones = CandidatoEleccion & {
  candidato: Candidato & { partido: PartidoPolitico };
  cargo: Cargo;
};

export function mapCandidatoEnEleccion(ce: CandidatoEleccionConRelaciones): CandidatoEnEleccion {
  return {
    ...mapCandidato(ce.candidato),
    cargo: { id: ce.cargo.id, nombre: ce.cargo.nombre },
    eleccionId: ce.eleccionId,
    esGanador: ce.ganador,
  };
}

function mapGrupoAgrupacion(g: { nombre: string; partido: PartidoPolitico | null; candidaturas: Candidatura[] }) {
  return {
    agrupacionNombre: g.nombre,
    partido: g.partido ? mapPartido(g.partido) : null,
    candidaturas: g.candidaturas.map(mapCandidaturaResumen),
  };
}

export function mapCandidaturasPorEleccion(
  eleccion: Eleccion,
  grupos: { nombre: string; partido: PartidoPolitico | null; candidaturas: Candidatura[] }[],
): CandidaturasPorEleccion {
  return {
    eleccionId: eleccion.id,
    anio: eleccion.anio,
    partidos: grupos.map(mapGrupoAgrupacion),
  };
}

export function mapCandidaturasPorDistrito(
  eleccion: Eleccion,
  distritos: {
    distrito: string;
    agrupaciones: { nombre: string; partido: PartidoPolitico | null; candidaturas: Candidatura[] }[];
  }[],
): CandidaturasPorDistrito {
  return {
    eleccionId: eleccion.id,
    anio: eleccion.anio,
    distritos: distritos.map((d) => ({
      distrito: d.distrito,
      agrupaciones: d.agrupaciones.map(mapGrupoAgrupacion),
    })),
  };
}
