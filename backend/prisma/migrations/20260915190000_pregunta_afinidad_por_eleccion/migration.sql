ALTER TABLE "PreguntaAfinidad" ADD COLUMN     "eleccionId" TEXT;

UPDATE "PreguntaAfinidad"
SET "eleccionId" = (SELECT id FROM "Eleccion" WHERE nombre = 'Elección Presidencial 2023' AND anio = 2023 LIMIT 1)
WHERE "eleccionId" IS NULL;

ALTER TABLE "PreguntaAfinidad" ALTER COLUMN "eleccionId" SET NOT NULL;

ALTER TABLE "PreguntaAfinidad" ADD CONSTRAINT "PreguntaAfinidad_eleccionId_fkey" FOREIGN KEY ("eleccionId") REFERENCES "Eleccion"("id") ON DELETE CASCADE ON UPDATE CASCADE;
