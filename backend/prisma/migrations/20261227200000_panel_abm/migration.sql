ALTER TYPE "TipoActividadPolitica" ADD VALUE 'DEBATE';

ALTER TABLE "Cargo" ADD COLUMN "activo" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "Eleccion" ADD COLUMN "activa" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "Propuesta" ADD COLUMN "archivada" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "ActividadPolitica" ADD COLUMN "conHora" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "eleccionId" TEXT;

ALTER TABLE "ParticipanteActividad" ADD COLUMN "candidatoId" TEXT;

CREATE INDEX "ActividadPolitica_eleccionId_idx" ON "ActividadPolitica"("eleccionId");

CREATE INDEX "ParticipanteActividad_candidatoId_idx" ON "ParticipanteActividad"("candidatoId");

ALTER TABLE "ActividadPolitica" ADD CONSTRAINT "ActividadPolitica_eleccionId_fkey" FOREIGN KEY ("eleccionId") REFERENCES "Eleccion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "ParticipanteActividad" ADD CONSTRAINT "ParticipanteActividad_candidatoId_fkey" FOREIGN KEY ("candidatoId") REFERENCES "Candidato"("id") ON DELETE SET NULL ON UPDATE CASCADE;
