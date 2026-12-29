import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import * as request from "supertest";
import { AppModule } from "../src/app.module";

describe("API CIVITAS (e2e)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix("api/v1");
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  const get = (ruta: string) => request(app.getHttpServer()).get(`/api/v1${ruta}`);

  describe("endpoints públicos", () => {
    it("GET /elecciones devuelve elecciones con año y tipo", async () => {
      const res = await get("/elecciones").expect(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
      expect(res.body[0]).toEqual(
        expect.objectContaining({ id: expect.any(String), anio: expect.any(Number), tipo: expect.any(String) }),
      );
    });

    it("GET /legislatura/legisladores?camara=SENADO&vigente=true devuelve la banca completa del Senado (72)", async () => {
      const res = await get("/legislatura/legisladores?camara=SENADO&vigente=true").expect(200);
      expect(res.body).toHaveLength(72);
    });

    it("el buscador encuentra a un político sin ficha de legislador, trae su historial y no expone el DNI", async () => {
      const { body } = await get("/personas?query=mauricio%20macri").expect(200);
      const macri = body.personas[0];
      expect(macri).toEqual(expect.objectContaining({ tipo: "persona", conTrayectoria: true }));
      const res = await get(`/personas/${macri.id}`).expect(200);
      expect(res.body.trayectoria.length).toBeGreaterThan(0);
      expect(JSON.stringify([body, res.body]).toLowerCase()).not.toContain("dni");
    });
    it("el buscador pide al menos 3 letras y devuelve 404 si la persona no existe", async () => {
      expect((await get("/personas?query=ma").expect(200)).body.total).toBe(0);
      await get("/personas/no-existe").expect(404);
    });

    it("el calendario de la agenda cuenta lo mismo que lista cada día", async () => {
      const mes = "2026-08";
      const dias: Record<string, number> = (await get(`/estado/actividades/por-dia/${mes}`).expect(200)).body;
      expect(Object.keys(dias).length).toBeGreaterThan(0);
      const { body } = await get(`/estado/actividades?desde=${mes}-01&hasta=${mes}-31`).expect(200);
      expect(Object.values(dias).reduce((a, b) => a + b, 0)).toBe(body.total);
      const [dia, cantidad] = Object.entries(dias)[0];
      const delDia = await get(`/estado/actividades?desde=${dia}&hasta=${dia}`).expect(200);
      expect(delDia.body.total).toBe(cantidad);
    });

    it("GET /legislatura/composicion/SENADO/:anio trae la cámara de ese año, distinta de la de otro", async () => {
      const [de2010, de2024] = await Promise.all(
        [2010, 2024].map(async (anio) => (await get(`/legislatura/composicion/SENADO/${anio}`).expect(200)).body),
      );
      expect(de2010.composicion.integrantes).toHaveLength(72);
      expect(de2010.composicion.fecha.slice(0, 4)).toBe("2010");
      expect(de2024.composicion.integrantes).not.toEqual(de2010.composicion.integrantes);
    });

    it("GET /legislatura/composicion/DIPUTADOS/:anio sin votaciones cargadas responde null", async () => {
      const res = await get("/legislatura/composicion/DIPUTADOS/2015").expect(200);
      expect(res.body.composicion).toBeNull();
    });

    it("GET /legislatura/legisladores/:id trae historial de bloques, resumen de votos y paginación", async () => {
      const [primero] = (await get("/legislatura/legisladores?camara=SENADO&vigente=true").expect(200)).body;
      const res = await get(`/legislatura/legisladores/${primero.id}?porPagina=5`).expect(200);
      expect(res.body.historial.length).toBeLessThanOrEqual(5);
      expect(res.body).toEqual(
        expect.objectContaining({
          historialBloques: expect.any(Array),
          resumenVotos: expect.objectContaining({ AFIRMATIVO: expect.any(Number) }),
          cargosPublicos: expect.any(Array),
          actividadesRecientes: expect.any(Array),
        }),
      );
      const totalResumen = Object.values(res.body.resumenVotos as Record<string, number>).reduce((a, b) => a + b, 0);
      expect(totalResumen).toBe(res.body.total);
    });

    it("GET /leyes/actividad devuelve el feed ordenado del más reciente al más antiguo", async () => {
      const res = await get("/leyes/actividad?porPagina=10").expect(200);
      expect(res.body.items).toHaveLength(10);
      const fechas = (res.body.items as { fecha: string | null }[]).map((i) => i.fecha ?? "");
      expect([...fechas].sort().reverse()).toEqual(fechas);
    });

    it("GET /leyes/actividad encuentra una ley por su nombre común y la muestra primero", async () => {
      const res = await get("/leyes/actividad?query=ley%20bases").expect(200);
      expect(res.body.items[0]).toMatchObject({ numeroLey: "27742", titulo: "Ley Bases" });
    });

    it("GET /leyes/actividad?tipo=LEY solo trae leyes sancionadas", async () => {
      const res = await get("/leyes/actividad?tipo=LEY&porPagina=5").expect(200);
      expect((res.body.items as { estado: string }[]).every((i) => i.estado === "SANCIONADA")).toBe(true);
    });

    it("POST /comparador devuelve candidatos y celdas en el orden pedido", async () => {
      const elecciones = (await get("/elecciones").expect(200)).body;
      const { id } = elecciones.find((e: { conPropuestas: boolean }) => e.conPropuestas);
      const candidatos = (await get(`/elecciones/${id}/candidatos`).expect(200)).body.map((c: { id: string }) => c.id);
      for (const candidatoIds of [candidatos, [...candidatos].reverse()]) {
        const { body } = await request(app.getHttpServer())
          .post("/api/v1/comparador")
          .send({ eleccionId: id, candidatoIds })
          .expect(201);
        expect(body.candidatos.map((c: { id: string }) => c.id)).toEqual(candidatoIds);
        for (const fila of body.filas) {
          expect(fila.celdas.map((c: { candidatoId: string }) => c.candidatoId)).toEqual(candidatoIds);
        }
      }
    });

    it("GET /estado/organigrama responde aunque todavía no haya datos", async () => {
      const res = await get("/estado/organigrama").expect(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe("validación de parámetros", () => {
    it("rechaza una cámara inválida con 400", () => get("/legislatura/legisladores?camara=CONGRESO").expect(400));
    it("rechaza un tipo de actividad inválido con 400", () => get("/estado/actividades?tipo=FIESTA").expect(400));
    it("rechaza una fecha y un mes imposibles con 400", async () => {
      await get("/estado/actividades?desde=2026-02-30").expect(400);
      await get("/estado/actividades/por-dia/2026-13").expect(400);
    });
    it("rechaza un poder inválido con 400", () => get("/estado/organigrama?poder=CUARTO").expect(400));
    it("devuelve 404 para un legislador inexistente", () =>
      get("/legislatura/legisladores/00000000-0000-0000-0000-000000000000").expect(404));
  });

  describe("endpoints protegidos (sin token → 401)", () => {
    it.each([
      ["GET", "/admin/resumen"],
      ["GET", "/admin/cambios"],
      ["POST", "/admin/cambios/lote"],
      ["POST", "/admin/importadores/senado_nomina/ejecutar"],
      ["GET", "/notificaciones"],
      ["GET", "/favoritos/ids"],
      ["POST", "/favoritos/legisladores/x"],
      ["GET", "/usuarios/me"],
    ])("%s %s", (metodo, ruta) => {
      const req = request(app.getHttpServer());
      return (metodo === "GET" ? req.get(`/api/v1${ruta}`) : req.post(`/api/v1${ruta}`)).expect(401);
    });

    it("las quejas y los mensajes del panel piden sesión", async () => {
      await get("/reclamos").expect(401);
      await get("/admin/reclamos").expect(401);
      await request(app.getHttpServer()).post("/api/v1/reclamos").send({}).expect(401);
    });
    it("un token inválido también es 401", () =>
      get("/admin/resumen").set("Authorization", "Bearer token-falso").expect(401));
  });

  it("GET /portada es público y no muestra fechas pasadas", async () => {
    const { body } = await request(app.getHttpServer()).get("/api/v1/portada").expect(200);
    const hoy = new Date().toLocaleDateString("en-CA", { timeZone: "America/Argentina/Buenos_Aires" });
    const ids = body.novedades.map((n: { id: string }) => n.id);
    expect(ids).toContain("congreso");
    expect(body.informate).toHaveLength(4);
    const fechas = body.novedades.map((n: { fecha: string | null }) => n.fecha).filter(Boolean);
    expect(fechas.filter((f: string) => f < hoy)).toEqual([]);
  });

  it("los parámetros inválidos dan 400, y las páginas fuera de rango se ajustan", async () => {
    for (const ruta of [
      "/elecciones?tipo=INVENTADA",
      "/elecciones?anio=abc",
      "/legislatura/votaciones?anio=2020",
      "/legislatura/votaciones?camara=SENADO&anio=abc",
      "/legislatura/composicion/SENADO/99999",
      "/leyes/actividad?anio=abc",
    ]) {
      await get(ruta).expect(400);
    }
    const [{ id }] = (await get("/legislatura/legisladores?camara=SENADO&vigente=true").expect(200)).body;
    const { body } = await get(`/legislatura/legisladores/${id}?pagina=-3&porPagina=100000`).expect(200);
    expect(body).toMatchObject({ pagina: 1, porPagina: 50 });
  });
});
