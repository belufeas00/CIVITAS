CREATE TYPE "NivelFuente" AS ENUM ('A', 'B', 'C');

CREATE TABLE "TrayectoriaPolitica" (
    "id" TEXT NOT NULL,
    "dni" INTEGER,
    "nombreCompleto" TEXT NOT NULL,
    "orden" INTEGER NOT NULL,
    "periodoTexto" TEXT NOT NULL,
    "fechaInicio" TIMESTAMP(3),
    "fechaFin" TIMESTAMP(3),
    "cargo" TEXT NOT NULL,
    "partido" TEXT,
    "comoLlego" TEXT NOT NULL,
    "nivelFuente" "NivelFuente" NOT NULL,
    "fuenteDescripcion" TEXT NOT NULL,
    "fuenteUrl" TEXT,
    "nota" TEXT,
    "legisladorId" TEXT,

    CONSTRAINT "TrayectoriaPolitica_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "TrayectoriaPolitica_dni_orden_key" ON "TrayectoriaPolitica"("dni", "orden");
CREATE INDEX "TrayectoriaPolitica_nombreCompleto_idx" ON "TrayectoriaPolitica"("nombreCompleto");

ALTER TABLE "TrayectoriaPolitica" ADD CONSTRAINT "TrayectoriaPolitica_legisladorId_fkey" FOREIGN KEY ("legisladorId") REFERENCES "Legislador"("id") ON DELETE SET NULL ON UPDATE CASCADE;
