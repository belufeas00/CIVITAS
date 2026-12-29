CREATE TYPE "PoderEstado" AS ENUM ('EJECUTIVO', 'LEGISLATIVO', 'JUDICIAL', 'EXTRAPODER');

CREATE TYPE "TipoOrganismo" AS ENUM ('PRESIDENCIA', 'JEFATURA_DE_GABINETE', 'MINISTERIO', 'SECRETARIA', 'SUBSECRETARIA', 'ORGANISMO_DESCENTRALIZADO', 'EMPRESA_ESTATAL', 'CAMARA_LEGISLATIVA', 'COMISION', 'TRIBUNAL', 'OTRO');

CREATE TYPE "TipoActividadPolitica" AS ENUM ('SESION_LEGISLATIVA', 'REUNION_COMISION', 'ACTO_DE_GOBIERNO', 'AGENDA_OFICIAL', 'CAMPANIA', 'DECLARACION_PUBLICA', 'AUDIENCIA_GESTION_INTERESES', 'OTRO');

CREATE TABLE "Organismo" (
    "id" TEXT NOT NULL,
    "clave" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "sigla" TEXT,
    "tipo" "TipoOrganismo" NOT NULL,
    "poder" "PoderEstado" NOT NULL,
    "padreId" TEXT,
    "vigenteDesde" TIMESTAMP(3),
    "vigenteHasta" TIMESTAMP(3),
    "normaCreacion" TEXT,
    "sitioWeb" TEXT,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "nivelFuente" "NivelFuente" NOT NULL,
    "fuenteDescripcion" TEXT NOT NULL,
    "fuenteUrl" TEXT,

    CONSTRAINT "Organismo_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CargoPublico" (
    "id" TEXT NOT NULL,
    "clave" TEXT NOT NULL,
    "organismoId" TEXT NOT NULL,
    "cargo" TEXT NOT NULL,
    "personaNombre" TEXT NOT NULL,
    "dni" INTEGER,
    "legisladorId" TEXT,
    "desde" TIMESTAMP(3),
    "hasta" TIMESTAMP(3),
    "normaDesignacion" TEXT,
    "nivelFuente" "NivelFuente" NOT NULL,
    "fuenteDescripcion" TEXT NOT NULL,
    "fuenteUrl" TEXT,

    CONSTRAINT "CargoPublico_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ActividadPolitica" (
    "id" TEXT NOT NULL,
    "clave" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL,
    "tipo" "TipoActividadPolitica" NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT,
    "lugar" TEXT,
    "organismoId" TEXT,
    "nivelFuente" "NivelFuente" NOT NULL,
    "fuenteDescripcion" TEXT NOT NULL,
    "fuenteUrl" TEXT,

    CONSTRAINT "ActividadPolitica_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ParticipanteActividad" (
    "id" TEXT NOT NULL,
    "actividadId" TEXT NOT NULL,
    "personaNombre" TEXT NOT NULL,
    "dni" INTEGER,
    "legisladorId" TEXT,
    "rol" TEXT,

    CONSTRAINT "ParticipanteActividad_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Organismo_clave_key" ON "Organismo"("clave");

CREATE INDEX "Organismo_padreId_idx" ON "Organismo"("padreId");

CREATE UNIQUE INDEX "CargoPublico_clave_key" ON "CargoPublico"("clave");

CREATE INDEX "CargoPublico_organismoId_idx" ON "CargoPublico"("organismoId");

CREATE INDEX "CargoPublico_legisladorId_idx" ON "CargoPublico"("legisladorId");

CREATE UNIQUE INDEX "ActividadPolitica_clave_key" ON "ActividadPolitica"("clave");

CREATE INDEX "ActividadPolitica_fecha_idx" ON "ActividadPolitica"("fecha");

CREATE INDEX "ActividadPolitica_tipo_fecha_idx" ON "ActividadPolitica"("tipo", "fecha");

CREATE INDEX "ParticipanteActividad_legisladorId_idx" ON "ParticipanteActividad"("legisladorId");

CREATE UNIQUE INDEX "ParticipanteActividad_actividadId_personaNombre_key" ON "ParticipanteActividad"("actividadId", "personaNombre");

ALTER TABLE "Organismo" ADD CONSTRAINT "Organismo_padreId_fkey" FOREIGN KEY ("padreId") REFERENCES "Organismo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "CargoPublico" ADD CONSTRAINT "CargoPublico_organismoId_fkey" FOREIGN KEY ("organismoId") REFERENCES "Organismo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CargoPublico" ADD CONSTRAINT "CargoPublico_legisladorId_fkey" FOREIGN KEY ("legisladorId") REFERENCES "Legislador"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ActividadPolitica" ADD CONSTRAINT "ActividadPolitica_organismoId_fkey" FOREIGN KEY ("organismoId") REFERENCES "Organismo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ParticipanteActividad" ADD CONSTRAINT "ParticipanteActividad_actividadId_fkey" FOREIGN KEY ("actividadId") REFERENCES "ActividadPolitica"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ParticipanteActividad" ADD CONSTRAINT "ParticipanteActividad_legisladorId_fkey" FOREIGN KEY ("legisladorId") REFERENCES "Legislador"("id") ON DELETE SET NULL ON UPDATE CASCADE;

