CREATE TABLE "Ley" (
    "id" TEXT NOT NULL,
    "idNormaOrigen" INTEGER NOT NULL,
    "tipoNorma" TEXT NOT NULL,
    "numeroNorma" TEXT NOT NULL,
    "claseNorma" TEXT,
    "organismoOrigen" TEXT,
    "fechaSancion" TIMESTAMP(3),
    "numeroBoletin" INTEGER,
    "fechaBoletin" TIMESTAMP(3),
    "paginaBoletin" INTEGER,
    "tituloResumido" TEXT,
    "tituloSumario" TEXT,
    "textoResumido" TEXT,
    "observaciones" TEXT,
    "textoOriginalUrl" TEXT,
    "textoActualizadoUrl" TEXT,
    "modificadaPorCount" INTEGER NOT NULL DEFAULT 0,
    "modificaACount" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Ley_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Ley_idNormaOrigen_key" ON "Ley"("idNormaOrigen");

CREATE INDEX "Ley_tipoNorma_idx" ON "Ley"("tipoNorma");

CREATE INDEX "Ley_fechaSancion_idx" ON "Ley"("fechaSancion");

CREATE INDEX "Ley_numeroNorma_idx" ON "Ley"("numeroNorma");
