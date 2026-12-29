CREATE TYPE "TipoRelacionLey" AS ENUM ('MODIFICADA_POR', 'MODIFICA_A');

CREATE TABLE "LeyModificacion" (
    "id" TEXT NOT NULL,
    "leyId" TEXT NOT NULL,
    "tipo" "TipoRelacionLey" NOT NULL,
    "otraNormaIdOrigen" INTEGER NOT NULL,
    "otraLeyId" TEXT,
    "otroTipoNorma" TEXT NOT NULL,
    "otroNumeroNorma" TEXT NOT NULL,
    "otraClaseNorma" TEXT,
    "otroOrganismoOrigen" TEXT,
    "otraFechaBoletin" TIMESTAMP(3),
    "otroTituloResumido" TEXT,
    "otroTituloSumario" TEXT,

    CONSTRAINT "LeyModificacion_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "LeyModificacion_otraLeyId_idx" ON "LeyModificacion"("otraLeyId");

CREATE UNIQUE INDEX "LeyModificacion_leyId_tipo_otraNormaIdOrigen_key" ON "LeyModificacion"("leyId", "tipo", "otraNormaIdOrigen");

ALTER TABLE "LeyModificacion" ADD CONSTRAINT "LeyModificacion_leyId_fkey" FOREIGN KEY ("leyId") REFERENCES "Ley"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "LeyModificacion" ADD CONSTRAINT "LeyModificacion_otraLeyId_fkey" FOREIGN KEY ("otraLeyId") REFERENCES "Ley"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER INDEX "Candidatura_anio_cargo_distrito_agrupacion_subcategoria_posicio" RENAME TO "Candidatura_anio_cargo_distrito_agrupacion_subcategoria_pos_key";

