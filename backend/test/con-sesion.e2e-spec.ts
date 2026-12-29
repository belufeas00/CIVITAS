import { execSync } from "child_process";
import { join } from "path";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { config } from "dotenv";
import * as request from "supertest";
import { PrismaService } from "../src/prisma/prisma.service";

const BACKEND = join(__dirname, "..");
config({ path: join(BACKEND, ".env") });
const url = new URL(process.env.DATABASE_URL!);
url.pathname = "/civitas_test";
process.env.DATABASE_URL = url.toString();

describe("API CIVITAS con sesión (e2e, base civitas_test)", () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    execSync("npx prisma migrate deploy", { cwd: BACKEND, env: process.env, stdio: "pipe" });
    const { AppModule } = await import("../src/app.module");
    const { FirebaseAdminService } = await import("../src/auth/firebase-admin.service");
    const { ThrottlerStorage } = await import("@nestjs/throttler");
    const modulo = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(FirebaseAdminService)
      .useValue({
        auth: () => ({
          verifyIdToken: async (uid: string, revisarRevocacion?: boolean) => {
            if (uid === "revocado" && revisarRevocacion) throw new Error("auth/id-token-revoked");
            return { uid, email: `${uid}@prueba.test`, email_verified: uid !== "sin-verificar" };
          },
        }),
      })
      .overrideProvider(ThrottlerStorage)
      .useValue({ increment: async () => ({ totalHits: 1, timeToExpire: 60, isBlocked: false, timeToBlockExpire: 0 }) })
      .compile();
    app = modulo.createNestApplication();
    app.setGlobalPrefix("api/v1");
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    prisma = app.get(PrismaService);
    const [{ base }] = await prisma.$queryRaw<{ base: string }[]>`SELECT current_database() AS base`;
    if (base !== "civitas_test") throw new Error(`Base inesperada: ${base}. No se borra nada.`);
    await prisma.$executeRawUnsafe(
      'TRUNCATE "Usuario", "PartidoPolitico", "Cargo", "Tema", "Eleccion", "Candidato", "ActividadPolitica", "VisitaDiaria", "Noticia" CASCADE',
    );
  }, 120_000);

  afterAll(async () => {
    await app?.close();
  });

  type Metodo = "get" | "post" | "put" | "delete";
  const como = (uid: string) => (metodo: Metodo, ruta: string, cuerpo?: object) =>
    request(app.getHttpServer())[metodo](`/api/v1${ruta}`).set("Authorization", `Bearer ${uid}`).send(cuerpo);
  const votante = como("votante");
  const admin = como("admin");
  const crear = async (recurso: string, datos: object): Promise<string> =>
    (await admin("post", `/admin/datos/${recurso}`, datos).expect(201)).body.id;

  const ids: Record<string, string> = {};
  const partido = (nombre: string) => ({
    nombre,
    siglas: "",
    colorHex: "#112233",
    logoUrl: null,
    descripcion: null,
    bloques: [],
  });
  const propuesta = () => ({
    titulo: "Más becas",
    partidoId: ids.partidoA,
    temaIds: [ids.tema],
    descripcion: "Versión inicial",
    fuente: "https://ejemplo.org/plataforma",
    archivada: false,
  });
  const pregunta = () => ({
    texto: "¿Más presupuesto educativo?",
    eleccionId: ids.eleccion,
    temaId: ids.tema,
    opciones: [-2, -1, 0, 1, 2].map((valor) => ({ texto: `Opción ${valor}`, valor })),
    posiciones: [
      { partidoId: ids.partidoA, valor: 2 },
      { partidoId: ids.partidoB, valor: -2 },
    ],
  });
  const eleccion = (activa = true) => ({
    nombre: "Presidencial 2031",
    pais: "Argentina",
    tipo: "PRESIDENCIAL",
    fecha: "2031-10-26",
    activa,
  });

  it("sin confirmar el email no se puede usar nada privado, ni completar el perfil", async () => {
    const sinVerificar = como("sin-verificar");
    await sinVerificar("get", "/usuarios/me").expect(403);
    await sinVerificar("post", "/auth/perfil", {
      nombre: "Prueba",
      pais: "Argentina",
      anioNacimiento: 1990,
      zonaGeografica: "Salta",
    }).expect(403);
    expect(await prisma.usuario.count({ where: { firebaseUid: "sin-verificar" } })).toBe(0);
  });

  it("nadie puede hacerse admin desde la API, y una sesión de admin revocada no entra al panel", async () => {
    const revocado = como("revocado");
    const perfil = { nombre: "Prueba", pais: "Argentina", anioNacimiento: 1990, zonaGeografica: "Salta", rol: "ADMIN" };
    expect((await revocado("post", "/auth/perfil", perfil).expect(201)).body.rol).toBe("VOTANTE");
    expect((await revocado("put", "/usuarios/me", { rol: "ADMIN" }).expect(200)).body.rol).toBe("VOTANTE");
    await prisma.usuario.update({ where: { firebaseUid: "revocado" }, data: { rol: "ADMIN" } });
    await revocado("get", "/admin/resumen").expect(401);
  });

  it("sin perfil: /usuarios/me da 404 y el resto 403; al completarlo queda como VOTANTE", async () => {
    await votante("get", "/usuarios/me").expect(404);
    await votante("get", "/favoritos/ids").expect(403);
    for (const u of [votante, admin]) {
      await u("post", "/auth/perfil", {
        nombre: "Prueba",
        pais: "Argentina",
        anioNacimiento: 1990,
        zonaGeografica: "Salta",
      }).expect(201);
    }
    expect((await votante("get", "/usuarios/me").expect(200)).body.rol).toBe("VOTANTE");
    await prisma.usuario.update({ where: { firebaseUid: "admin" }, data: { rol: "ADMIN" } });
  });

  it("el perfil rechaza nombres inventados, edades imposibles y menores de 13, y guarda sin espacios de más", async () => {
    const nuevo = como("nuevo");
    const perfil = { nombre: "Ana", pais: "Argentina", anioNacimiento: 1990, zonaGeografica: "Salta" };
    const anio = new Date().getFullYear();
    for (const mal of [
      { nombre: "" },
      { nombre: "   " },
      { nombre: "<b>Ana</b>" },
      { nombre: "12345" },
      { nombre: "a".repeat(61) },
      { apellido: "=1+1" },
      { pais: "?" },
      { anioNacimiento: 90 },
      { anioNacimiento: anio + 1 },
      { anioNacimiento: anio - 12 },
      { anioNacimiento: "1990" },
      { zonaGeografica: undefined },
      { zonaGeografica: "" },
      { zonaGeografica: "Zona sur" },
    ]) {
      await nuevo("post", "/auth/perfil", { ...perfil, ...mal }).expect(400);
    }
    const creado = await nuevo("post", "/auth/perfil", { ...perfil, nombre: "  María  José ", apellido: "O’Connor" });
    expect(creado.body).toMatchObject({ nombre: "María José", apellido: "O’Connor" });
    await nuevo("put", "/usuarios/me", { nombre: "<script>" }).expect(400);
    await nuevo("put", "/usuarios/me", { zonaGeografica: "Zona sur" }).expect(400);
    const mudado = await nuevo("put", "/usuarios/me", { zonaGeografica: "Vivo en el exterior" }).expect(200);
    expect(mudado.body.zonaGeografica).toBe("Vivo en el exterior");
    expect(mudado.body.apellido).toBe("O’Connor");
    expect((await nuevo("put", "/usuarios/me", { apellido: "" }).expect(200)).body.apellido).toBeNull();
  });

  it("noticias: el panel las publica en la portada, y las ocultas, futuras o vencidas no se ven", async () => {
    const dia = (n: number) =>
      new Date(Date.now() + n * 86_400_000).toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
    const noticia = (cambios: object) => ({
      titulo: "Visible",
      resumen: "Una frase.",
      texto: "Primer párrafo.\n\n  Segundo.  ",
      imagenUrl: "https://ejemplo.org/foto.jpg",
      fuente: "",
      fuenteUrl: "https://ejemplo.org/nota",
      fecha: dia(0),
      hasta: null,
      publicada: true,
      ...cambios,
    });
    const visibles = async () => (await request(app.getHttpServer()).get("/api/v1/portada").expect(200)).body.noticias;
    expect(await visibles()).toEqual([]);
    const id = await crear("noticias", noticia({}));
    await crear("noticias", noticia({ titulo: "Último día", fecha: dia(-5), hasta: dia(0) }));
    await crear("noticias", noticia({ titulo: "Oculta", publicada: false }));
    await crear("noticias", noticia({ titulo: "Futura", fecha: dia(2) }));
    await crear("noticias", noticia({ titulo: "Vencida", fecha: dia(-5), hasta: dia(-1) }));

    const lista = await visibles();
    expect(lista.map((n: { titulo: string }) => n.titulo)).toEqual(["Visible", "Último día"]);
    expect(lista[0]).toMatchObject({
      id,
      publicada: dia(0),
      detalle: ["Primer párrafo.", "Segundo."],
      oficiales: [{ texto: "Ver la fuente", organismo: "ejemplo.org", url: "https://ejemplo.org/nota" }],
    });

    for (const mal of [
      { titulo: " " },
      { titulo: "t".repeat(101) },
      { imagenUrl: "http://ejemplo.org/foto.jpg" },
      { fuenteUrl: "javascript:alert(1)" },
      { fecha: "2027-02-31" },
      { hasta: dia(-1) },
    ]) {
      await admin("post", "/admin/datos/noticias", noticia(mal)).expect(400);
    }
    await votante("post", "/admin/datos/noticias", noticia({})).expect(403);
    await admin("delete", `/admin/datos/noticias/${id}`).expect(204);
    expect(await visibles()).toHaveLength(1);
  });

  it("un VOTANTE no puede leer ni escribir en el panel", async () => {
    await votante("get", "/admin/datos/partidos").expect(403);
    await votante("post", "/admin/datos/temas", { nombre: "X" }).expect(403);
    await votante("delete", "/admin/datos/temas/x").expect(403);
  });

  it("ADMIN carga partidos, tema, cargo, elección, candidatos, propuesta y pregunta", async () => {
    ids.partidoA = await crear("partidos", partido("Partido A"));
    ids.partidoB = await crear("partidos", partido("Partido B"));
    ids.tema = await crear("temas", { nombre: "Educación", descripcion: "" });
    ids.cargo = await crear("cargos", { nombre: "Presidente", activo: true });
    ids.eleccion = await crear("elecciones", eleccion());
    for (const [clave, partidoId] of [
      ["candidatoA", ids.partidoA],
      ["candidatoB", ids.partidoB],
    ]) {
      ids[clave] = await crear("candidatos", {
        nombre: "Nombre",
        apellido: clave,
        partidoId,
        fotoUrl: "",
        elecciones: [{ eleccionId: ids.eleccion, cargoId: ids.cargo, ganador: false }],
      });
    }
    ids.propuesta = await crear("propuestas", propuesta());
    ids.pregunta = await crear("preguntas", pregunta());

    const publico = (await votante("get", `/elecciones/${ids.eleccion}/candidatos`).expect(200)).body;
    expect(publico).toHaveLength(2);
    for (const r of ["partidos", "candidatos", "elecciones", "cargos", "temas", "propuestas", "preguntas", "eventos"]) {
      await admin("get", `/admin/datos/${r}`).expect(200);
    }
  });

  it("lo que devuelve el panel se puede volver a guardar tal cual", async () => {
    for (const r of [
      "partidos",
      "candidatos",
      "elecciones",
      "cargos",
      "temas",
      "propuestas",
      "preguntas",
      "noticias",
    ]) {
      const [fila] = (await admin("get", `/admin/datos/${r}`)).body;
      await admin("put", `/admin/datos/${r}/${fila.id}`, fila).expect(200);
      expect((await admin("get", `/admin/datos/${r}`)).body.find((f: { id: string }) => f.id === fila.id)).toEqual(
        fila,
      );
    }
  });

  it("rechaza datos inválidos, repetidos o inexistentes", async () => {
    await admin("post", "/admin/datos/partidos", { ...partido("C"), colorHex: "rojo" }).expect(400);
    await admin("post", "/admin/datos/partidos", { ...partido("C"), logoUrl: "javascript:alert(1)" }).expect(400);
    await admin("post", "/admin/datos/partidos", partido("partido a")).expect(409);
    await admin("post", "/admin/datos/temas", { nombre: "Educación" }).expect(409);
    await admin("post", "/admin/datos/temas", { nombre: "  " }).expect(400);
    await admin("post", "/admin/datos/elecciones", { ...eleccion(), fecha: "2031-02-31" }).expect(400);
    await admin("post", "/admin/datos/propuestas", { ...propuesta(), partidoId: "no-existe" }).expect(400);
    await admin("post", "/admin/datos/preguntas", { ...pregunta(), opciones: [{ texto: "a", valor: 5 }] }).expect(400);
    await admin("put", "/admin/datos/temas/no-existe", { nombre: "Otro" }).expect(404);
    await admin("get", "/admin/datos/usuarios").expect(404);
    await admin("get", "/admin/datos/constructor").expect(404);
  });

  it("un partido vinculado por nombre a datos históricos no se puede renombrar ni borrar", async () => {
    const id = await crear("partidos", partido("Unión Cívica Radical"));
    await admin("put", `/admin/datos/partidos/${id}`, partido("Otro nombre")).expect(400);
    await admin("delete", `/admin/datos/partidos/${id}`).expect(409);
  });

  it("VOTANTE: favoritos, y aviso cuando una propuesta que sigue cambia de versión", async () => {
    await votante("post", `/favoritos/propuestas/${ids.propuesta}`).expect(201);
    await votante("post", `/favoritos/candidatos/${ids.candidatoA}`).expect(201);
    await admin("put", `/admin/datos/propuestas/${ids.propuesta}`, {
      ...propuesta(),
      descripcion: "Versión nueva",
    }).expect(200);

    for (const tipo of ["candidatos", "propuestas", "legisladores"]) {
      await votante("post", `/favoritos/${tipo}/no-existe`).expect(404);
    }
    const favoritos = (await votante("get", "/favoritos").expect(200)).body;
    expect(favoritos.candidatos).toHaveLength(1);
    expect(favoritos.propuestas[0].versiones).toHaveLength(2);
    expect((await votante("get", "/notificaciones/no-leidas").expect(200)).body.noLeidas).toBe(1);
    await votante("post", "/notificaciones/leidas").expect(204);
    expect((await votante("get", "/notificaciones/no-leidas")).body.noLeidas).toBe(0);
    await admin("delete", `/admin/datos/propuestas/${ids.propuesta}`).expect(409);
  });

  it("VOTANTE: hace el test completo y el resultado es por tema", async () => {
    await votante("put", "/usuarios/me", { temasPrioritarios: [ids.tema] }).expect(200);
    const test = (await votante("post", "/afinidad/tests", { eleccionId: ids.eleccion }).expect(201)).body;
    expect(test.preguntas[0].opciones.map((o: { valor: number }) => o.valor)).toEqual([-2, -1, 0, 1, 2]);
    const opcion = test.preguntas[0].opciones[4];
    await votante("put", "/usuarios/me", { temasPrioritarios: ["no-existe"] }).expect(400);
    expect((await votante("get", "/usuarios/me")).body.temasPrioritarios).toEqual([ids.tema]);
    expect(test.respondidas).toEqual([]);
    await votante("post", `/afinidad/tests/${test.testId}/finalizar`).expect(400);
    for (const mal of [{ opcionId: "no-existe" }, { preguntaId: "no-existe" }]) {
      const cuerpo = { preguntaId: test.preguntas[0].id, opcionId: opcion.id, ...mal };
      await votante("post", `/afinidad/tests/${test.testId}/respuestas`, cuerpo).expect(400);
    }
    await votante("post", `/afinidad/tests/${test.testId}/respuestas`, {
      testId: test.testId,
      preguntaId: test.preguntas[0].id,
      opcionId: opcion.id,
    }).expect(201);
    const retomado = (await votante("post", "/afinidad/tests", { eleccionId: ids.eleccion }).expect(201)).body;
    expect(retomado).toMatchObject({ testId: test.testId, respondidas: [test.preguntas[0].id] });
    const { porTema } = (await votante("post", `/afinidad/tests/${test.testId}/finalizar`).expect(201)).body;
    expect(porTema).toHaveLength(1);
    expect(porTema[0].esPrioritario).toBe(true);
    expect(porTema[0].ranking.map((r: { porcentaje: number }) => r.porcentaje)).toEqual([100, 0]);
    await admin("post", `/afinidad/tests/${test.testId}/finalizar`).expect(404);
  });

  it("una pregunta ya respondida admite corregir textos y posturas, pero no lo que cambia el cálculo", async () => {
    const [fila] = (await admin("get", "/admin/datos/preguntas")).body;
    const ruta = `/admin/datos/preguntas/${fila.id}`;
    await admin("put", ruta, {
      ...fila,
      texto: "¿Corregida?",
      posiciones: [{ partidoId: ids.partidoA, valor: 1 }],
    }).expect(200);
    await admin("put", ruta, { ...fila, opciones: fila.opciones.slice(1) }).expect(409);
    await admin("delete", ruta).expect(409);
    expect(await prisma.respuestaTest.count()).toBe(1);
  });

  it("comparador y listado ocultan propuestas archivadas", async () => {
    const comparar = () =>
      votante("post", "/comparador", { eleccionId: ids.eleccion, candidatoIds: [ids.candidatoA, ids.candidatoB] });
    expect((await comparar().expect(201)).body.filas).toHaveLength(1);
    const repetido = { eleccionId: ids.eleccion, candidatoIds: [ids.candidatoA, ids.candidatoA] };
    await votante("post", "/comparador", repetido).expect(400);
    await admin("put", `/admin/datos/propuestas/${ids.propuesta}`, {
      ...propuesta(),
      descripcion: "Versión nueva",
      archivada: true,
    }).expect(200);
    expect((await comparar().expect(201)).body.filas).toHaveLength(0);
    expect((await votante("get", `/propuestas?temaId=${ids.tema}`)).body).toHaveLength(0);
  });

  it("evento con hora argentina, vinculado a elección y candidato", async () => {
    const evento = {
      titulo: "Debate presidencial",
      tipo: "DEBATE",
      fecha: "2031-10-05",
      hora: "21:00",
      lugar: "UBA",
      eleccionId: ids.eleccion,
      participantes: [{ personaNombre: "Nombre candidatoA", rol: "Candidato", candidatoId: ids.candidatoA }],
      nivelFuente: "A",
      fuenteDescripcion: "Cámara Nacional Electoral",
    };
    const id = await crear("eventos", evento);
    const publico = (await votante("get", `/estado/actividades/${id}`).expect(200)).body;
    expect(publico).toMatchObject({ fecha: "2031-10-06T00:00:00.000Z", conHora: true, eleccion: { id: ids.eleccion } });
    const [fila] = (await admin("get", "/admin/datos/eventos")).body;
    expect(fila).toMatchObject({ fecha: "2031-10-05", hora: "21:00" });
    expect((await votante("get", `/estado/actividades?candidatoId=${ids.candidatoA}`)).body.total).toBe(1);
    expect((await votante("get", `/estado/actividades?candidatoId=${ids.candidatoB}`)).body.total).toBe(0);
    await admin("post", "/admin/datos/eventos", { ...evento, hora: "25:00" }).expect(400);
    await admin("delete", `/admin/datos/eventos/${id}`).expect(204);
    await votante("get", `/estado/actividades/${id}`).expect(404);
  });

  it("lo que está en uso no se borra; la elección desactivada sale del listado y no acepta tests", async () => {
    for (const [r, id] of [
      ["elecciones", ids.eleccion],
      ["cargos", ids.cargo],
      ["temas", ids.tema],
      ["partidos", ids.partidoA],
    ]) {
      await admin("delete", `/admin/datos/${r}/${id}`).expect(409);
    }
    await admin("put", `/admin/datos/elecciones/${ids.eleccion}`, eleccion(false)).expect(200);
    expect((await votante("get", "/elecciones").expect(200)).body).toHaveLength(0);
    await votante("post", "/afinidad/tests", { eleccionId: ids.eleccion }).expect(403);
  });

  it("agenda del Senado: la próxima sesión llega a la portada, y si la retiran deja de anunciarse", async () => {
    const { importarAgendaSenado } = await import("../src/estado/importar-agenda-senado.lib");
    await prisma.organismo.upsert({
      where: { clave: "senado" },
      update: {},
      create: {
        clave: "senado",
        nombre: "Senado",
        tipo: "OTRO",
        poder: "LEGISLATIVO",
        nivelFuente: "A",
        fuenteDescripcion: "Prueba",
      },
    });
    const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    const manana = new Date(Date.now() + 86_400_000).toLocaleDateString("en-CA", {
      timeZone: "America/Argentina/Buenos_Aires",
    });
    const pagina = (eventos: Record<string, string>) => async (dia: string) =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(Date.parse(`${dia}T00:00:00Z`) + i * 86_400_000);
        const mes = d.toLocaleDateString("es-AR", { month: "long", timeZone: "UTC" });
        const titulo = eventos[d.toISOString().slice(0, 10)];
        return (
          `<div class="mods cab" id="ac${i}"><span>${DIAS[d.getUTCDay()]} ${d.getUTCDate()} de ${mes}</span></div>` +
          (titulo ? `<div class="mods ev" id="99${i}"><span class="textReg16_blueTit2">${titulo}</span></div>` : "")
        );
      }).join("");
    const congreso = async () =>
      (await votante("get", "/portada").expect(200)).body.novedades.find((n: { id: string }) => n.id === "congreso");

    await importarAgendaSenado(prisma, { descargar: pagina({ [manana]: "14:30 h - Sesión especial" }) });
    expect(await congreso()).toMatchObject({ titulo: "Sesión especial", fecha: manana });
    await importarAgendaSenado(prisma, { descargar: pagina({ [manana]: "14:30 h - SUSPENDIDA - Sesión especial" }) });
    expect((await congreso()).fecha).toBeNull();
    const { retiradas } = await importarAgendaSenado(prisma, { descargar: pagina({}) });
    expect(retiradas).toBe(1);
  });

  it("estadísticas: solo para admin, por rango de edad y sin datos de nadie en particular", async () => {
    await votante("get", "/admin/estadisticas").expect(403);

    const anio = new Date().getFullYear();
    const eleccionDb = await prisma.eleccion.create({
      data: {
        nombre: "Elección de estadísticas",
        anio: 2099,
        pais: "Argentina",
        tipo: "PRESIDENCIAL",
        fecha: new Date("2099-10-01"),
      },
    });
    const tema = await prisma.tema.create({ data: { nombre: "Tema de estadísticas" } });
    const p = await prisma.preguntaAfinidad.create({
      data: {
        texto: "¿Pregunta de estadísticas?",
        temaId: tema.id,
        eleccionId: eleccionDb.id,
        opciones: { create: [-2, -1, 0, 1, 2].map((valor) => ({ texto: `Opción ${valor}`, valor })) },
      },
      include: { opciones: { orderBy: { valor: "asc" } } },
    });
    const responder = (usuarioId: string, opcion: number, finalizadoEn: Date | null) =>
      prisma.testAfinidad.create({
        data: {
          usuarioId,
          eleccionId: eleccionDb.id,
          finalizadoEn,
          respuestas: { create: { preguntaId: p.id, opcionId: p.opciones[opcion].id } },
        },
      });
    const edades = [...Array(6).fill(30), ...Array(6).fill(55), 80];
    for (const [i, edad] of edades.entries()) {
      const { id } = await prisma.usuario.create({
        data: {
          firebaseUid: `est-${i}`,
          email: `est-${i}@prueba.test`,
          nombre: `Reservado${i}`,
          pais: "Argentina",
          anioNacimiento: anio - edad,
          zonaGeografica: edad === 30 ? "Chaco" : edad === 55 ? "Mendoza" : null,
        },
      });
      await responder(id, 0, new Date("2026-01-01"));
      await responder(id, edad === 30 ? 4 : 1, new Date("2026-02-01"));
      await responder(id, 2, null);
    }

    const ruta = `/admin/estadisticas?dias=7&eleccionId=${eleccionDb.id}`;
    const { body } = await admin("get", ruta).expect(200);
    expect(body.test.personas).toBe(13);
    const [pregunta1] = body.test.preguntas;
    const porGrupo = Object.fromEntries(
      pregunta1.grupos.map((g: { grupo: string; porcentajes: number[] }) => [g.grupo, g.porcentajes]),
    );
    expect(porGrupo["Todas las edades"]).toEqual([0, 53.8, 0, 0, 46.2]);
    expect([porGrupo["25 a 34"], porGrupo["50 a 64"]].filter((x) => x.length === 0)).toHaveLength(1);
    expect(porGrupo["65 o más"]).toEqual([]);
    expect(pregunta1.gruposPorProvincia).toHaveLength(1);
    expect(pregunta1.gruposPorProvincia[0]).toMatchObject({ grupo: "Mendoza", personas: 6 });
    const provincias = body.provincias.filas.map((f: { nombre: string }) => f.nombre);
    expect(provincias).toContain("Mendoza");
    expect(provincias).not.toContain("Sin provincia cargada");
    expect(JSON.stringify(body)).not.toMatch(/@prueba|Reservado|est-\d|usuarioId/);
    await admin("get", "/admin/estadisticas?eleccionId=no-existe").expect(404);
  });

  it("visitas: suma sin sesión, rechaza datos inventados y no guarda nada de la persona", async () => {
    const visitar = (cuerpo: object) => request(app.getHttpServer()).post("/api/v1/visitas").send(cuerpo);
    await Promise.all(Array.from({ length: 5 }, () => visitar({ seccion: "agenda", plataforma: "WEB" }).expect(204)));
    await visitar({ seccion: "agenda", plataforma: "APP", rangoEdad: "25 a 34" }).expect(204);
    await visitar({ seccion: "inventada", plataforma: "WEB" }).expect(400);
    await visitar({ seccion: "agenda", plataforma: "WEB", rangoEdad: "33 años" }).expect(400);

    const { body } = await admin("get", "/admin/estadisticas?dias=7").expect(200);
    expect(body.visitas.porDia).toHaveLength(7);
    expect(body.visitas.porDia[6]).toMatchObject({ web: 5, app: 1 });
    expect(body.visitas.porSeccion).toEqual([{ seccion: "Agenda", web: 5, app: 1 }]);
    expect(Object.keys((await prisma.visitaDiaria.findFirst())!).sort()).toEqual([
      "cantidad",
      "dia",
      "plataforma",
      "rangoEdad",
      "seccion",
    ]);
  });
});
