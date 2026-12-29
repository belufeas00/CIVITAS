ALTER TABLE "Candidatura" ALTER COLUMN "dni" DROP NOT NULL;
ALTER TABLE "Candidatura" ALTER COLUMN "posicion" DROP NOT NULL;

DROP INDEX "Candidatura_anio_cargo_dni_key";
CREATE UNIQUE INDEX "Candidatura_anio_cargo_distrito_agrupacion_subcategoria_posicion_key"
  ON "Candidatura"("anio", "cargo", "distrito", "agrupacion", "subcategoria", "posicion");
