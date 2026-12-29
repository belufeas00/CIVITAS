CREATE TYPE "TipoReclamo" AS ENUM ('QUEJA', 'CORRECCION', 'SUGERENCIA');

ALTER TYPE "TipoNotificacion" ADD VALUE 'RECLAMO_NUEVO';
ALTER TYPE "TipoNotificacion" ADD VALUE 'RECLAMO_RESPONDIDO';

CREATE TABLE "Reclamo" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "tipo" "TipoReclamo" NOT NULL,
    "asunto" TEXT NOT NULL,
    "mensaje" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "respuesta" TEXT,
    "respondidoEn" TIMESTAMP(3),

    CONSTRAINT "Reclamo_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Reclamo_usuarioId_creadoEn_idx" ON "Reclamo"("usuarioId", "creadoEn");
CREATE INDEX "Reclamo_respondidoEn_creadoEn_idx" ON "Reclamo"("respondidoEn", "creadoEn");

ALTER TABLE "Reclamo" ADD CONSTRAINT "Reclamo_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
