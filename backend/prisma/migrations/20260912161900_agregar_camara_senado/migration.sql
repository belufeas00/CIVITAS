CREATE TYPE "Camara" AS ENUM ('DIPUTADOS', 'SENADO');

ALTER TABLE "Legislador" RENAME COLUMN "personaIdHcdn" TO "personaIdOrigen";
ALTER TABLE "Legislador" ADD COLUMN "camara" "Camara" NOT NULL DEFAULT 'DIPUTADOS';

ALTER TABLE "Votacion" RENAME COLUMN "actaIdHcdn" TO "actaIdOrigen";
ALTER TABLE "Votacion" ADD COLUMN "camara" "Camara" NOT NULL DEFAULT 'DIPUTADOS';
ALTER TABLE "Votacion" ALTER COLUMN "nroPeriodo" DROP NOT NULL;

DROP INDEX "Votacion_actaIdHcdn_key";
CREATE UNIQUE INDEX "Votacion_camara_actaIdOrigen_key" ON "Votacion"("camara", "actaIdOrigen");
