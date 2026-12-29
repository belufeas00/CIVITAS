import {
  nombreDistrito,
  nombreLegible,
  sinTildes,
  tituloDesdeMayusculas,
  type BusquedaPersonas,
  type PersonaDetalle,
} from "@civitas/shared";
import { Injectable, NotFoundException } from "@nestjs/common";
import { mapCargo } from "../estado/estado.mapper";
import { mapCandidatura, mapTrayectoriaHito } from "../legislatura/legislatura.mapper";
import { PrismaService } from "../prisma/prisma.service";
import { buscarPersonas, type PersonaIndexada } from "./personas.lib";

const VIGENCIA_INDICE = 10 * 60 * 1000;
const MAXIMO_RESULTADOS = 30;
const LETRAS_MINIMAS = 3;
const PESO_TRAYECTORIA = 1000;
const PESO_LEGISLADOR = 100;
const PESO_FUNCIONARIO = 50;

@Injectable()
export class PersonasService {
  private indice: { personas: PersonaIndexada[]; vence: number } | null = null;

  constructor(private readonly prisma: PrismaService) {}

  async buscar(query: string): Promise<BusquedaPersonas> {
    const texto = query.trim();
    const personas = await this.obtenerIndice();
    const encontradas =
      sinTildes(texto).replace(/[^\p{L}]/gu, "").length >= LETRAS_MINIMAS
        ? buscarPersonas(personas, texto)
        : texto
          ? []
          : personas.filter((p) => p.conTrayectoria).sort((a, b) => a.nombre.localeCompare(b.nombre));
    return {
      total: encontradas.length,
      personas: (texto ? encontradas.slice(0, MAXIMO_RESULTADOS) : encontradas).map(({ peso: _peso, ...p }) => p),
    };
  }

  async obtener(id: string): Promise<PersonaDetalle> {
    const [candidatura, hito, deCandidato] = await Promise.all([
      this.prisma.candidatura.findUnique({ where: { id } }),
      this.prisma.trayectoriaPolitica.findUnique({ where: { id } }),
      this.prisma.candidatura.findFirst({ where: { candidatoId: id } }),
    ]);
    const origen = candidatura ?? hito ?? deCandidato;
    if (!origen) throw new NotFoundException("Persona no encontrada.");
    const { dni } = origen;
    const [trayectoria, candidaturas, cargosPublicos] = dni
      ? await Promise.all([
          this.prisma.trayectoriaPolitica.findMany({ where: { dni }, orderBy: { orden: "asc" } }),
          this.prisma.candidatura.findMany({ where: { dni }, orderBy: { anio: "desc" } }),
          this.prisma.cargoPublico.findMany({
            where: { dni },
            include: { organismo: { select: { nombre: true } } },
            orderBy: { desde: "desc" },
          }),
        ])
      : [[], candidatura ? [candidatura] : [], []];
    return {
      nombre: nombreLegible(origen.nombreCompleto),
      trayectoria: trayectoria.map(mapTrayectoriaHito),
      candidaturas: candidaturas.map(mapCandidatura),
      cargosPublicos: cargosPublicos.map(mapCargo),
    };
  }

  private async obtenerIndice(): Promise<PersonaIndexada[]> {
    if (this.indice && this.indice.vence > Date.now()) return this.indice.personas;
    const personas = await this.armarIndice();
    this.indice = { personas, vence: Date.now() + VIGENCIA_INDICE };
    return personas;
  }

  private async armarIndice(): Promise<PersonaIndexada[]> {
    const ahora = new Date();
    const [legisladores, hitos, candidaturas, cargos] = await Promise.all([
      this.prisma.legislador.findMany(),
      this.prisma.trayectoriaPolitica.findMany({
        select: { id: true, dni: true, legisladorId: true, nombreCompleto: true },
      }),
      this.prisma.candidatura.findMany({ orderBy: { anio: "desc" } }),
      this.prisma.cargoPublico.findMany({
        where: { OR: [{ hasta: null }, { hasta: { gte: ahora } }] },
        include: { organismo: { select: { nombre: true, tipo: true } } },
      }),
    ]);

    const personas: PersonaIndexada[] = [];
    const porLegislador = new Map<string, PersonaIndexada>();
    const porDni = new Map<number, PersonaIndexada>();
    const buscar = (d: { dni: number | null; legisladorId: string | null }) =>
      (d.legisladorId ? porLegislador.get(d.legisladorId) : undefined) ?? (d.dni ? porDni.get(d.dni) : undefined);
    const agregar = (persona: PersonaIndexada, dni: number | null) => {
      personas.push(persona);
      if (dni) porDni.set(dni, persona);
      return persona;
    };

    for (const l of legisladores) {
      const camara = l.camara === "SENADO" ? "Senado" : "Diputados";
      const enFunciones = !!l.mandatoHasta && l.mandatoHasta >= ahora;
      const partes = [
        enFunciones ? camara : `Pasó por ${camara === "Senado" ? "el Senado" : camara}`,
        l.bloqueActual && tituloDesdeMayusculas(l.bloqueActual),
        l.distrito && nombreDistrito(l.distrito),
      ];
      const persona: PersonaIndexada = {
        tipo: "legislador",
        id: l.id,
        nombre: nombreLegible(l.nombreCompleto),
        detalle: partes.filter(Boolean).join(" · "),
        conTrayectoria: false,
        peso: PESO_LEGISLADOR + (enFunciones ? 1 : 0),
      };
      porLegislador.set(l.id, agregar(persona, l.dni));
    }
    for (const c of candidaturas) {
      const existente = buscar(c);
      if (existente) {
        existente.peso++;
        if (c.candidatoId && existente.tipo === "persona")
          Object.assign(existente, { tipo: "candidato", id: c.candidatoId });
        continue;
      }
      agregar(
        {
          tipo: c.candidatoId ? "candidato" : "persona",
          id: c.candidatoId ?? c.id,
          nombre: nombreLegible(c.nombreCompleto),
          detalle: `Candidatura ${c.anio} · ${tituloDesdeMayusculas(c.cargo)} · ${tituloDesdeMayusculas(c.agrupacion)}`,
          conTrayectoria: false,
          peso: 1,
        },
        c.dni,
      );
    }
    for (const h of hitos) {
      const persona =
        buscar(h) ??
        agregar(
          {
            tipo: "persona",
            id: h.id,
            nombre: nombreLegible(h.nombreCompleto),
            detalle: "Trayectoria política",
            conTrayectoria: false,
            peso: 0,
          },
          h.dni,
        );
      if (!persona.conTrayectoria) persona.peso += PESO_TRAYECTORIA;
      persona.conTrayectoria = true;
    }
    for (const c of cargos) {
      const seExplicaSolo = c.organismo.tipo === "PRESIDENCIA" || c.organismo.tipo === "CAMARA_LEGISLATIVA";
      const detalle = seExplicaSolo ? c.cargo : `${c.cargo} · ${c.organismo.nombre}`;
      const existente = buscar(c);
      if (existente) {
        existente.detalle = detalle;
        existente.peso += PESO_FUNCIONARIO;
      } else
        agregar(
          {
            tipo: "funcionario",
            id: c.organismoId,
            nombre: nombreLegible(c.personaNombre),
            detalle,
            conTrayectoria: false,
            peso: PESO_FUNCIONARIO,
          },
          c.dni,
        );
    }
    return personas;
  }
}
