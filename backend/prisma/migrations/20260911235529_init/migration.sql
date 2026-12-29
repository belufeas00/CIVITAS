CREATE TYPE "RolNombre" AS ENUM ('VOTANTE', 'ADMIN');

CREATE TYPE "TipoEleccion" AS ENUM ('PRESIDENCIAL', 'LEGISLATIVA', 'MUNICIPAL', 'PROVINCIAL', 'OTRA');

CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "firebaseUid" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT,
    "pais" TEXT NOT NULL,
    "anioNacimiento" INTEGER NOT NULL,
    "zonaGeografica" TEXT,
    "rol" "RolNombre" NOT NULL DEFAULT 'VOTANTE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Tema" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,

    CONSTRAINT "Tema_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "UsuarioTemaPrioritario" (
    "usuarioId" TEXT NOT NULL,
    "temaId" TEXT NOT NULL,

    CONSTRAINT "UsuarioTemaPrioritario_pkey" PRIMARY KEY ("usuarioId","temaId")
);

CREATE TABLE "Cargo" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "Cargo_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PartidoPolitico" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "siglas" TEXT,
    "colorHex" TEXT,
    "logoUrl" TEXT,

    CONSTRAINT "PartidoPolitico_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Eleccion" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "pais" TEXT NOT NULL,
    "anio" INTEGER NOT NULL,
    "tipo" "TipoEleccion" NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Eleccion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Candidato" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "biografia" TEXT,
    "fotoUrl" TEXT,
    "partidoId" TEXT NOT NULL,

    CONSTRAINT "Candidato_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CandidatoEleccion" (
    "candidatoId" TEXT NOT NULL,
    "eleccionId" TEXT NOT NULL,
    "cargoId" TEXT NOT NULL,

    CONSTRAINT "CandidatoEleccion_pkey" PRIMARY KEY ("candidatoId","eleccionId")
);

CREATE TABLE "Propuesta" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcionResumida" TEXT NOT NULL,
    "candidatoId" TEXT NOT NULL,

    CONSTRAINT "Propuesta_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PropuestaVersion" (
    "id" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "descripcion" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "propuestaId" TEXT NOT NULL,

    CONSTRAINT "PropuestaVersion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PropuestaTema" (
    "propuestaId" TEXT NOT NULL,
    "temaId" TEXT NOT NULL,

    CONSTRAINT "PropuestaTema_pkey" PRIMARY KEY ("propuestaId","temaId")
);

CREATE TABLE "PreguntaAfinidad" (
    "id" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "temaId" TEXT NOT NULL,

    CONSTRAINT "PreguntaAfinidad_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "OpcionRespuesta" (
    "id" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "valor" INTEGER NOT NULL,
    "preguntaId" TEXT NOT NULL,

    CONSTRAINT "OpcionRespuesta_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TestAfinidad" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "eleccionId" TEXT NOT NULL,
    "finalizadoEn" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TestAfinidad_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "RespuestaTest" (
    "id" TEXT NOT NULL,
    "testId" TEXT NOT NULL,
    "preguntaId" TEXT NOT NULL,
    "opcionId" TEXT NOT NULL,

    CONSTRAINT "RespuestaTest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CandidatoPosicionAfinidad" (
    "id" TEXT NOT NULL,
    "candidatoId" TEXT NOT NULL,
    "preguntaId" TEXT NOT NULL,
    "valor" INTEGER NOT NULL,

    CONSTRAINT "CandidatoPosicionAfinidad_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AfinidadUsuarioCandidato" (
    "id" TEXT NOT NULL,
    "testId" TEXT NOT NULL,
    "candidatoId" TEXT NOT NULL,
    "porcentajeAfinidad" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "AfinidadUsuarioCandidato_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Usuario_firebaseUid_key" ON "Usuario"("firebaseUid");

CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

CREATE UNIQUE INDEX "Tema_nombre_key" ON "Tema"("nombre");

CREATE UNIQUE INDEX "Cargo_nombre_key" ON "Cargo"("nombre");

CREATE UNIQUE INDEX "PropuestaVersion_propuestaId_version_key" ON "PropuestaVersion"("propuestaId", "version");

CREATE UNIQUE INDEX "RespuestaTest_testId_preguntaId_key" ON "RespuestaTest"("testId", "preguntaId");

CREATE UNIQUE INDEX "CandidatoPosicionAfinidad_candidatoId_preguntaId_key" ON "CandidatoPosicionAfinidad"("candidatoId", "preguntaId");

CREATE UNIQUE INDEX "AfinidadUsuarioCandidato_testId_candidatoId_key" ON "AfinidadUsuarioCandidato"("testId", "candidatoId");

ALTER TABLE "UsuarioTemaPrioritario" ADD CONSTRAINT "UsuarioTemaPrioritario_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "UsuarioTemaPrioritario" ADD CONSTRAINT "UsuarioTemaPrioritario_temaId_fkey" FOREIGN KEY ("temaId") REFERENCES "Tema"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Candidato" ADD CONSTRAINT "Candidato_partidoId_fkey" FOREIGN KEY ("partidoId") REFERENCES "PartidoPolitico"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "CandidatoEleccion" ADD CONSTRAINT "CandidatoEleccion_candidatoId_fkey" FOREIGN KEY ("candidatoId") REFERENCES "Candidato"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CandidatoEleccion" ADD CONSTRAINT "CandidatoEleccion_eleccionId_fkey" FOREIGN KEY ("eleccionId") REFERENCES "Eleccion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CandidatoEleccion" ADD CONSTRAINT "CandidatoEleccion_cargoId_fkey" FOREIGN KEY ("cargoId") REFERENCES "Cargo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Propuesta" ADD CONSTRAINT "Propuesta_candidatoId_fkey" FOREIGN KEY ("candidatoId") REFERENCES "Candidato"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PropuestaVersion" ADD CONSTRAINT "PropuestaVersion_propuestaId_fkey" FOREIGN KEY ("propuestaId") REFERENCES "Propuesta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PropuestaTema" ADD CONSTRAINT "PropuestaTema_propuestaId_fkey" FOREIGN KEY ("propuestaId") REFERENCES "Propuesta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PropuestaTema" ADD CONSTRAINT "PropuestaTema_temaId_fkey" FOREIGN KEY ("temaId") REFERENCES "Tema"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PreguntaAfinidad" ADD CONSTRAINT "PreguntaAfinidad_temaId_fkey" FOREIGN KEY ("temaId") REFERENCES "Tema"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "OpcionRespuesta" ADD CONSTRAINT "OpcionRespuesta_preguntaId_fkey" FOREIGN KEY ("preguntaId") REFERENCES "PreguntaAfinidad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TestAfinidad" ADD CONSTRAINT "TestAfinidad_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TestAfinidad" ADD CONSTRAINT "TestAfinidad_eleccionId_fkey" FOREIGN KEY ("eleccionId") REFERENCES "Eleccion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RespuestaTest" ADD CONSTRAINT "RespuestaTest_testId_fkey" FOREIGN KEY ("testId") REFERENCES "TestAfinidad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RespuestaTest" ADD CONSTRAINT "RespuestaTest_preguntaId_fkey" FOREIGN KEY ("preguntaId") REFERENCES "PreguntaAfinidad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "RespuestaTest" ADD CONSTRAINT "RespuestaTest_opcionId_fkey" FOREIGN KEY ("opcionId") REFERENCES "OpcionRespuesta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CandidatoPosicionAfinidad" ADD CONSTRAINT "CandidatoPosicionAfinidad_candidatoId_fkey" FOREIGN KEY ("candidatoId") REFERENCES "Candidato"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CandidatoPosicionAfinidad" ADD CONSTRAINT "CandidatoPosicionAfinidad_preguntaId_fkey" FOREIGN KEY ("preguntaId") REFERENCES "PreguntaAfinidad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AfinidadUsuarioCandidato" ADD CONSTRAINT "AfinidadUsuarioCandidato_testId_fkey" FOREIGN KEY ("testId") REFERENCES "TestAfinidad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AfinidadUsuarioCandidato" ADD CONSTRAINT "AfinidadUsuarioCandidato_candidatoId_fkey" FOREIGN KEY ("candidatoId") REFERENCES "Candidato"("id") ON DELETE CASCADE ON UPDATE CASCADE;
