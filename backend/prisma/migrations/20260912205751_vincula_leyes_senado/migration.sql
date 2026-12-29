ALTER TABLE "Ley" ADD COLUMN     "expedienteSenado" TEXT,
ADD COLUMN     "extractoSenado" TEXT,
ADD COLUMN     "fechaSancionSenado" TIMESTAMP(3),
ADD COLUMN     "vinculacionSenadoIntentadaEn" TIMESTAMP(3),
ADD COLUMN     "votacionSenadoId" TEXT;

CREATE UNIQUE INDEX "Ley_votacionSenadoId_key" ON "Ley"("votacionSenadoId");

ALTER TABLE "Ley" ADD CONSTRAINT "Ley_votacionSenadoId_fkey" FOREIGN KEY ("votacionSenadoId") REFERENCES "Votacion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

