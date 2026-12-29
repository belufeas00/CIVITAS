CREATE TYPE "EstadoCambio" AS ENUM ('PENDIENTE', 'APROBADO', 'RECHAZADO', 'ERROR');

CREATE TABLE "CambioPendiente" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "clave" TEXT NOT NULL,
    "fuente" TEXT NOT NULL,
    "resumen" TEXT NOT NULL,
    "datos" JSONB NOT NULL,
    "antes" JSONB,
    "hashDatos" TEXT NOT NULL,
    "estado" "EstadoCambio" NOT NULL DEFAULT 'PENDIENTE',
    "error" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,
    "resueltoEn" TIMESTAMP(3),
    "resueltoPorId" TEXT,

    CONSTRAINT "CambioPendiente_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AlertaImportador" (
    "id" TEXT NOT NULL,
    "fuente" TEXT NOT NULL,
    "mensaje" TEXT NOT NULL,
    "detalle" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "vista" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "AlertaImportador_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CambioPendiente_estado_fuente_idx" ON "CambioPendiente"("estado", "fuente");

CREATE UNIQUE INDEX "CambioPendiente_tipo_clave_key" ON "CambioPendiente"("tipo", "clave");

CREATE INDEX "AlertaImportador_vista_creadoEn_idx" ON "AlertaImportador"("vista", "creadoEn");

ALTER TABLE "CambioPendiente" ADD CONSTRAINT "CambioPendiente_resueltoPorId_fkey" FOREIGN KEY ("resueltoPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

