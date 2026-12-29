CREATE TABLE "FuenteEstado" (
    "id" TEXT NOT NULL,
    "fuente" TEXT NOT NULL,
    "ultimaEjecucionEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaDatoMasReciente" TIMESTAMP(3),
    "fechaPublicadaFuente" TIMESTAMP(3),
    "confiable" BOOLEAN NOT NULL DEFAULT true,
    "detalle" TEXT,

    CONSTRAINT "FuenteEstado_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "FuenteEstado_fuente_key" ON "FuenteEstado"("fuente");
