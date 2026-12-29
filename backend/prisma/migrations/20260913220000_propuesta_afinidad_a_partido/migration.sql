ALTER TABLE "Propuesta" ADD COLUMN "partidoId" TEXT;
UPDATE "Propuesta" p SET "partidoId" = c."partidoId" FROM "Candidato" c WHERE c.id = p."candidatoId";
ALTER TABLE "Propuesta" ALTER COLUMN "partidoId" SET NOT NULL;
ALTER TABLE "Propuesta" DROP CONSTRAINT "Propuesta_candidatoId_fkey";
ALTER TABLE "Propuesta" DROP COLUMN "candidatoId";
ALTER TABLE "Propuesta" ADD CONSTRAINT "Propuesta_partidoId_fkey"
  FOREIGN KEY ("partidoId") REFERENCES "PartidoPolitico"("id") ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE "CandidatoPosicionAfinidad" RENAME TO "PartidoPosicionAfinidad";
ALTER TABLE "PartidoPosicionAfinidad" RENAME COLUMN "candidatoId" TO "partidoId";
ALTER TABLE "PartidoPosicionAfinidad" DROP CONSTRAINT "CandidatoPosicionAfinidad_candidatoId_fkey";
UPDATE "PartidoPosicionAfinidad" pp SET "partidoId" = c."partidoId" FROM "Candidato" c WHERE c.id = pp."partidoId";

ALTER TABLE "PartidoPosicionAfinidad" ADD CONSTRAINT "PartidoPosicionAfinidad_partidoId_fkey"
  FOREIGN KEY ("partidoId") REFERENCES "PartidoPolitico"("id") ON UPDATE CASCADE ON DELETE CASCADE;
ALTER TABLE "PartidoPosicionAfinidad" RENAME CONSTRAINT "CandidatoPosicionAfinidad_preguntaId_fkey" TO "PartidoPosicionAfinidad_preguntaId_fkey";
ALTER TABLE "PartidoPosicionAfinidad" RENAME CONSTRAINT "CandidatoPosicionAfinidad_pkey" TO "PartidoPosicionAfinidad_pkey";

DROP INDEX "CandidatoPosicionAfinidad_candidatoId_preguntaId_key";
CREATE UNIQUE INDEX "PartidoPosicionAfinidad_partidoId_preguntaId_key" ON "PartidoPosicionAfinidad"("partidoId", "preguntaId");
