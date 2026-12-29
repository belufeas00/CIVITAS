import { PLATAFORMAS_VISITA, RANGOS_EDAD, rangoDeEdad, SECCIONES_VISITA } from "@civitas/shared";
import type { CuadroPorEdad, EstadisticasAdmin, RangoEdad, SeccionVisita } from "@civitas/shared";
import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { diaArgentino } from "../common/hora-argentina";
import {
  contarPorRango,
  cuadroPorPersona,
  cuadroProvincias,
  grupoProvincia,
  GRUPOS_PROVINCIA,
  gruposDeRespuestas,
  gruposVisibles,
  MINIMO_PERSONAS,
} from "./estadisticas.lib";

const DIA_MS = 86_400_000;
const MAXIMO_FAVORITOS = 10;

@Injectable()
export class EstadisticasService {
  constructor(private readonly prisma: PrismaService) {}

  async obtener(dias: number, eleccionId?: string): Promise<EstadisticasAdmin> {
    const ahora = new Date();
    const usuarios = await this.prisma.usuario.findMany({
      select: {
        id: true,
        anioNacimiento: true,
        zonaGeografica: true,
        createdAt: true,
        temasPrioritarios: { select: { tema: { select: { nombre: true } } } },
        testsAfinidad: { select: { finalizadoEn: true } },
        _count: { select: { favoritosCandidato: true, favoritosPropuesta: true, favoritosLegislador: true } },
      },
    });
    const rangoDe = new Map(usuarios.map((u) => [u.id, rangoDeEdad(u.anioNacimiento, ahora)]));
    const provinciaDe = new Map(usuarios.map((u) => [u.id, grupoProvincia(u.zonaGeografica)]));
    const porRango = contarPorRango([...rangoDe.values()]);
    const visibles = gruposVisibles(porRango);

    const [temas, favoritos, test, visitas] = await Promise.all([
      this.temasPrioritarios(rangoDe, porRango),
      this.favoritos(rangoDe, porRango),
      this.test(rangoDe, provinciaDe, eleccionId),
      this.visitas(ahora, dias, visibles.rangos),
    ]);

    return {
      minimo: MINIMO_PERSONAS,
      dias,
      personas: {
        registradas: usuarios.length,
        nuevas: usuarios.filter((u) => u.createdAt.getTime() >= ahora.getTime() - dias * DIA_MS).length,
        terminaronTest: usuarios.filter((u) => u.testsAfinidad.some((t) => t.finalizadoEn)).length,
        conTestSinTerminar: usuarios.filter(
          (u) => u.testsAfinidad.length > 0 && !u.testsAfinidad.some((t) => t.finalizadoEn),
        ).length,
        siguenAlgo: usuarios.filter(
          ({ _count: c }) => c.favoritosCandidato + c.favoritosPropuesta + c.favoritosLegislador > 0,
        ).length,
      },
      registradasPorEdad: {
        filas: [
          {
            nombre: "Personas registradas",
            total: usuarios.length,
            porRango: porRango.map((n, i) => (visibles.rangos[i] ? n : null)),
          },
        ],
      },
      provincias: cuadroProvincias(
        usuarios.map((u) => ({
          provincia: grupoProvincia(u.zonaGeografica),
          terminoTest: u.testsAfinidad.some((t) => t.finalizadoEn),
          temas: u.temasPrioritarios.map((t) => t.tema.nombre),
        })),
      ),
      temasPrioritarios: temas,
      favoritos,
      test,
      visitas,
    };
  }

  private async temasPrioritarios(rangoDe: Map<string, RangoEdad>, porRango: number[]): Promise<CuadroPorEdad> {
    const temas = await this.prisma.tema.findMany({
      select: { nombre: true, usuariosPrioridad: { select: { usuarioId: true } } },
    });
    return this.porcentajeDePersonas(
      temas.map((t) => ({ nombre: t.nombre, usuarioIds: t.usuariosPrioridad.map((u) => u.usuarioId) })),
      rangoDe,
      porRango,
    );
  }

  private async favoritos(
    rangoDe: Map<string, RangoEdad>,
    porRango: number[],
  ): Promise<EstadisticasAdmin["favoritos"]> {
    const usuario = { select: { usuarioId: true } };
    const conFavoritos = { where: { favoritos: { some: {} } } };
    const [candidatos, propuestas, legisladores] = await Promise.all([
      this.prisma.candidato.findMany({ ...conFavoritos, select: { nombre: true, apellido: true, favoritos: usuario } }),
      this.prisma.propuesta.findMany({
        ...conFavoritos,
        select: { titulo: true, partido: { select: { nombre: true } }, favoritos: usuario },
      }),
      this.prisma.legislador.findMany({ ...conFavoritos, select: { nombreCompleto: true, favoritos: usuario } }),
    ]);
    const armar = (items: { nombre: string; favoritos: { usuarioId: string }[] }[]) =>
      this.porcentajeDePersonas(
        items
          .sort((a, b) => b.favoritos.length - a.favoritos.length)
          .slice(0, MAXIMO_FAVORITOS)
          .map((i) => ({ nombre: i.nombre, usuarioIds: i.favoritos.map((f) => f.usuarioId) })),
        rangoDe,
        porRango,
      );
    return {
      candidatos: armar(candidatos.map((c) => ({ nombre: `${c.nombre} ${c.apellido}`, favoritos: c.favoritos }))),
      propuestas: armar(
        propuestas.map((p) => ({ nombre: `${p.titulo} (${p.partido.nombre})`, favoritos: p.favoritos })),
      ),
      legisladores: armar(legisladores.map((l) => ({ nombre: l.nombreCompleto, favoritos: l.favoritos }))),
    };
  }

  private porcentajeDePersonas(
    items: { nombre: string; usuarioIds: string[] }[],
    rangoDe: Map<string, RangoEdad>,
    porRango: number[],
  ): CuadroPorEdad {
    return cuadroPorPersona(
      items.map(({ nombre, usuarioIds }) => ({
        nombre,
        valores: usuarioIds.flatMap((id) => {
          const rango = rangoDe.get(id);
          return rango ? [{ rango, valor: 100 }] : [];
        }),
      })),
      porRango,
    );
  }

  private async test(
    rangoDe: Map<string, RangoEdad>,
    provinciaDe: Map<string, string>,
    pedida?: string,
  ): Promise<EstadisticasAdmin["test"]> {
    const elecciones = await this.prisma.eleccion.findMany({
      where: { preguntasAfinidad: { some: {} } },
      select: { id: true, nombre: true },
      orderBy: { fecha: "desc" },
    });
    if (pedida && !elecciones.some((e) => e.id === pedida)) {
      throw new NotFoundException("Esa elección no tiene test de afinidad.");
    }
    const eleccionId = pedida ?? elecciones[0]?.id ?? null;
    if (!eleccionId) return { elecciones, eleccionId, personas: 0, preguntas: [], afinidad: [] };

    const [tests, preguntas] = await Promise.all([
      this.prisma.testAfinidad.findMany({
        where: { eleccionId, finalizadoEn: { not: null } },
        distinct: ["usuarioId"],
        orderBy: { finalizadoEn: "desc" },
        select: {
          usuarioId: true,
          respuestas: { select: { preguntaId: true, opcionId: true } },
          resultados: {
            select: {
              porcentaje: true,
              partido: { select: { nombre: true } },
              tema: { select: { nombre: true } },
            },
          },
        },
      }),
      this.prisma.preguntaAfinidad.findMany({
        where: { eleccionId },
        select: {
          id: true,
          texto: true,
          tema: { select: { nombre: true } },
          opciones: { select: { id: true, texto: true, valor: true }, orderBy: { valor: "asc" } },
        },
        orderBy: [{ tema: { nombre: "asc" } }, { texto: "asc" }],
      }),
    ]);

    const conRango = tests.flatMap((t) => {
      const rango = rangoDe.get(t.usuarioId);
      return rango ? [{ ...t, rango, provincia: provinciaDe.get(t.usuarioId)! }] : [];
    });
    const respuestasA = (preguntaId: string, grupo: "rango" | "provincia") =>
      conRango.flatMap((t) =>
        t.respuestas.filter((r) => r.preguntaId === preguntaId).map((r) => ({ grupo: t[grupo], opcionId: r.opcionId })),
      );
    const temas = new Map<
      string,
      { personas: RangoEdad[]; partidos: Map<string, { rango: RangoEdad; valor: number }[]> }
    >();
    for (const t of conRango) {
      for (const tema of new Set(t.resultados.map((r) => r.tema.nombre))) {
        const actual = temas.get(tema) ?? { personas: [], partidos: new Map() };
        actual.personas.push(t.rango);
        temas.set(tema, actual);
      }
      for (const r of t.resultados) {
        const { partidos } = temas.get(r.tema.nombre)!;
        partidos.set(r.partido.nombre, [
          ...(partidos.get(r.partido.nombre) ?? []),
          { rango: t.rango, valor: r.porcentaje },
        ]);
      }
    }

    return {
      elecciones,
      eleccionId,
      personas: conRango.length,
      preguntas: preguntas.map((p) => ({
        id: p.id,
        tema: p.tema.nombre,
        texto: p.texto,
        opciones: p.opciones.map(({ texto, valor }) => ({ texto, valor })),
        grupos: gruposDeRespuestas(
          p.opciones.map((o) => o.id),
          respuestasA(p.id, "rango"),
        ),
        gruposPorProvincia: gruposDeRespuestas(
          p.opciones.map((o) => o.id),
          respuestasA(p.id, "provincia"),
          GRUPOS_PROVINCIA,
        )
          .slice(1)
          .filter((g) => g.personas !== null),
      })),
      afinidad: [...temas]
        .sort(([a], [b]) => a.localeCompare(b, "es"))
        .map(([tema, { personas, partidos }]) => ({
          tema,
          cuadro: cuadroPorPersona(
            [...partidos].map(([nombre, valores]) => ({ nombre, valores })),
            contarPorRango(personas),
          ),
        })),
    };
  }

  private async visitas(ahora: Date, dias: number, rangosVisibles: boolean[]): Promise<EstadisticasAdmin["visitas"]> {
    const lista = Array.from({ length: dias }, (_, i) =>
      diaArgentino(new Date(ahora.getTime() - (dias - 1 - i) * DIA_MS)),
    );
    const filas = await this.prisma.visitaDiaria.findMany({ where: { dia: { gte: new Date(lista[0]) } } });
    const sumar = (cumple: (f: (typeof filas)[number]) => boolean) =>
      filas.filter(cumple).reduce((a, f) => a + f.cantidad, 0);
    const [web, app] = PLATAFORMAS_VISITA;
    const secciones = Object.keys(SECCIONES_VISITA) as SeccionVisita[];

    return {
      porDia: lista.map((dia) => {
        const esDia = (f: (typeof filas)[number]) => f.dia.toISOString().slice(0, 10) === dia;
        return {
          dia,
          web: sumar((f) => esDia(f) && f.plataforma === web),
          app: sumar((f) => esDia(f) && f.plataforma === app),
        };
      }),
      porSeccion: secciones
        .map((s) => ({
          seccion: SECCIONES_VISITA[s],
          web: sumar((f) => f.seccion === s && f.plataforma === web),
          app: sumar((f) => f.seccion === s && f.plataforma === app),
        }))
        .filter((s) => s.web + s.app > 0)
        .sort((a, b) => b.web + b.app - (a.web + a.app)),
      porEdad: {
        filas: secciones
          .map((s) => ({
            nombre: SECCIONES_VISITA[s],
            total: sumar((f) => f.seccion === s),
            porRango: RANGOS_EDAD.map((r, i) =>
              rangosVisibles[i] ? sumar((f) => f.seccion === s && f.rangoEdad === r) : null,
            ),
          }))
          .filter((f) => f.total > 0)
          .sort((a, b) => b.total - a.total),
      },
    };
  }
}
