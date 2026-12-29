ALTER TABLE "Candidatura" ADD COLUMN "cargo" TEXT;
ALTER TABLE "Candidatura" ALTER COLUMN "camara" DROP NOT NULL;

UPDATE "Candidatura" SET "cargo" = CASE "camara"
  WHEN 'DIPUTADOS' THEN 'DIPUTADOS NACIONALES'
  WHEN 'SENADO' THEN 'SENADORES NACIONALES'
END;

ALTER TABLE "Candidatura" ALTER COLUMN "cargo" SET NOT NULL;

DROP INDEX "Candidatura_anio_camara_dni_key";
CREATE UNIQUE INDEX "Candidatura_anio_cargo_dni_key" ON "Candidatura"("anio", "cargo", "dni");
