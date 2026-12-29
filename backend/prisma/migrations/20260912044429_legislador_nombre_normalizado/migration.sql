DROP INDEX "Legislador_nombreCompleto_key";

ALTER TABLE "Legislador" ADD COLUMN     "nombreNormalizado" TEXT NOT NULL;

CREATE UNIQUE INDEX "Legislador_nombreNormalizado_key" ON "Legislador"("nombreNormalizado");
