import { NivelFuente, PoderEstado, PrismaClient, TipoActividadPolitica, TipoOrganismo } from "@prisma/client";

interface Fuente {
  nivelFuente: NivelFuente;
  fuenteDescripcion: string;
  fuenteUrl?: string;
}

export interface OrganismoArchivo extends Fuente {
  clave: string;
  nombre: string;
  sigla?: string;
  tipo: TipoOrganismo;
  poder: PoderEstado;
  padre?: string;
  vigenteDesde?: string;
  vigenteHasta?: string;
  normaCreacion?: string;
  sitioWeb?: string;
  orden?: number;
}

export interface CargoArchivo extends Fuente {
  clave: string;
  organismo: string;
  cargo: string;
  personaNombre: string;
  dni?: number;
  desde?: string;
  hasta?: string;
  normaDesignacion?: string;
}

export interface ActividadArchivo extends Fuente {
  clave: string;
  fecha: string;
  hora?: string;
  tipo: TipoActividadPolitica;
  titulo: string;
  descripcion?: string;
  lugar?: string;
  organismo?: string;
  participantes?: {
    personaNombre: string;
    dni?: number;
    rol?: string;
    candidato?: string;
  }[];
}

export interface ArchivoEstado {
  organismos?: OrganismoArchivo[];
  cargos?: CargoArchivo[];
  actividades?: ActividadArchivo[];
}

function fecha(texto: string | undefined, campo: string): Date | null {
  if (!texto) return null;
  const m = texto.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) throw new Error(`${campo}: fecha "${texto}" inválida (formato esperado YYYY-MM-DD).`);
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

function validarEnum<T extends string>(valor: string, valores: Record<string, T>, campo: string): T {
  if (!Object.values(valores).includes(valor as T)) {
    throw new Error(`${campo}: "${valor}" no es válido. Opciones: ${Object.values(valores).join(", ")}.`);
  }
  return valor as T;
}

function fuente(f: Fuente, campo: string) {
  if (!f.fuenteDescripcion)
    throw new Error(`${campo}: falta fuenteDescripcion (toda fila tiene que decir de dónde sale).`);
  return {
    nivelFuente: validarEnum(f.nivelFuente, NivelFuente, `${campo}.nivelFuente`),
    fuenteDescripcion: f.fuenteDescripcion,
    fuenteUrl: f.fuenteUrl ?? null,
  };
}

export interface ResultadoImportacionEstado {
  organismos: number;
  cargos: number;
  actividades: number;
  vinculadosALegislador: number;
}

export async function importarEstado(
  prisma: PrismaClient,
  archivo: ArchivoEstado,
  log: (mensaje: string) => void = () => {},
): Promise<ResultadoImportacionEstado> {
  const resultado: ResultadoImportacionEstado = { organismos: 0, cargos: 0, actividades: 0, vinculadosALegislador: 0 };
  const legisladorPorDni = new Map(
    (await prisma.legislador.findMany({ where: { dni: { not: null } }, select: { id: true, dni: true } })).map((l) => [
      l.dni!,
      l.id,
    ]),
  );
  const vincular = (dni?: number) => {
    const id = dni ? (legisladorPorDni.get(dni) ?? null) : null;
    if (id) resultado.vinculadosALegislador++;
    return id;
  };

  const candidatoPorNombre = new Map(
    (await prisma.candidato.findMany({ select: { id: true, nombre: true, apellido: true } })).map((c) => [
      `${c.nombre} ${c.apellido}`,
      c.id,
    ]),
  );
  const candidatoPorLegislador = new Map(
    (
      await prisma.legislador.findMany({
        where: { candidatoId: { not: null } },
        select: { id: true, candidatoId: true },
      })
    ).map((l) => [l.id, l.candidatoId]),
  );

  const idPorClave = new Map<string, string>();
  for (const o of archivo.organismos ?? []) {
    const campo = `organismos[${o.clave}]`;
    const datos = {
      nombre: o.nombre,
      sigla: o.sigla ?? null,
      tipo: validarEnum(o.tipo, TipoOrganismo, `${campo}.tipo`),
      poder: validarEnum(o.poder, PoderEstado, `${campo}.poder`),
      vigenteDesde: fecha(o.vigenteDesde, `${campo}.vigenteDesde`),
      vigenteHasta: fecha(o.vigenteHasta, `${campo}.vigenteHasta`),
      normaCreacion: o.normaCreacion ?? null,
      sitioWeb: o.sitioWeb ?? null,
      orden: o.orden ?? 0,
      ...fuente(o, campo),
    };
    const guardado = await prisma.organismo.upsert({
      where: { clave: o.clave },
      update: datos,
      create: { clave: o.clave, ...datos },
    });
    idPorClave.set(o.clave, guardado.id);
    resultado.organismos++;
  }
  const idDeOrganismo = async (clave: string, campo: string) => {
    const id = idPorClave.get(clave) ?? (await prisma.organismo.findUnique({ where: { clave } }))?.id;
    if (!id) throw new Error(`${campo}: no existe ningún organismo con clave "${clave}".`);
    idPorClave.set(clave, id);
    return id;
  };
  for (const o of archivo.organismos ?? []) {
    const padreId = o.padre ? await idDeOrganismo(o.padre, `organismos[${o.clave}].padre`) : null;
    await prisma.organismo.update({ where: { clave: o.clave }, data: { padreId } });
  }

  for (const c of archivo.cargos ?? []) {
    const campo = `cargos[${c.clave}]`;
    const datos = {
      organismoId: await idDeOrganismo(c.organismo, `${campo}.organismo`),
      cargo: c.cargo,
      personaNombre: c.personaNombre,
      dni: c.dni ?? null,
      legisladorId: vincular(c.dni),
      desde: fecha(c.desde, `${campo}.desde`),
      hasta: fecha(c.hasta, `${campo}.hasta`),
      normaDesignacion: c.normaDesignacion ?? null,
      ...fuente(c, campo),
    };
    await prisma.cargoPublico.upsert({
      where: { clave: c.clave },
      update: datos,
      create: { clave: c.clave, ...datos },
    });
    resultado.cargos++;
  }

  for (const a of archivo.actividades ?? []) {
    const campo = `actividades[${a.clave}]`;
    const fechaActividad = fecha(a.fecha, `${campo}.fecha`);
    if (!fechaActividad) throw new Error(`${campo}: falta la fecha.`);
    if (a.hora && !/^([01]\d|2[0-3]):[0-5]\d$/.test(a.hora)) {
      throw new Error(`${campo}.hora: "${a.hora}" inválida (formato esperado HH:MM).`);
    }
    const datos = {
      fecha: a.hora ? new Date(`${a.fecha}T${a.hora}:00-03:00`) : fechaActividad,
      conHora: !!a.hora,
      tipo: validarEnum(a.tipo, TipoActividadPolitica, `${campo}.tipo`),
      titulo: a.titulo,
      descripcion: a.descripcion ?? null,
      lugar: a.lugar ?? null,
      organismoId: a.organismo ? await idDeOrganismo(a.organismo, `${campo}.organismo`) : null,
      ...fuente(a, campo),
    };
    const actividad = await prisma.actividadPolitica.upsert({
      where: { clave: a.clave },
      update: datos,
      create: { clave: a.clave, ...datos },
    });
    await prisma.participanteActividad.deleteMany({ where: { actividadId: actividad.id } });
    await prisma.participanteActividad.createMany({
      data: (a.participantes ?? []).map((p) => {
        if (p.candidato && !candidatoPorNombre.has(p.candidato)) {
          throw new Error(`${campo}.participantes: no existe ningún candidato "${p.candidato}".`);
        }
        const legisladorId = vincular(p.dni);
        return {
          actividadId: actividad.id,
          personaNombre: p.personaNombre,
          dni: p.dni ?? null,
          legisladorId,
          candidatoId: p.candidato
            ? candidatoPorNombre.get(p.candidato)
            : legisladorId && candidatoPorLegislador.get(legisladorId),
          rol: p.rol ?? null,
        };
      }),
    });
    resultado.actividades++;
  }

  log(
    `Listo. Organismos: ${resultado.organismos}. Cargos: ${resultado.cargos}. Actividades: ${resultado.actividades}. ` +
      `Vinculados a un legislador por DNI: ${resultado.vinculadosALegislador}.`,
  );
  return resultado;
}
