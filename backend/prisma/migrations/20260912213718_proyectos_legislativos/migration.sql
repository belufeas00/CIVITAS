CREATE TYPE "EstadoTramiteProyecto" AS ENUM ('MEDIA_SANCION_PENDIENTE_REVISORA', 'VUELTA_A_ORIGEN_CON_MODIFICACIONES', 'RECHAZADO_ESTE_ANIO', 'SANCIONADO');

CREATE TABLE "ProyectoLegislativo" (
    "id" TEXT NOT NULL,
    "expediente" TEXT NOT NULL,
    "camaraOrigen" "Camara" NOT NULL,
    "tipo" TEXT,
    "extracto" TEXT,
    "estado" "EstadoTramiteProyecto" NOT NULL,
    "leyId" TEXT,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProyectoLegislativo_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TramiteEvento" (
    "id" TEXT NOT NULL,
    "proyectoId" TEXT NOT NULL,
    "camara" "Camara" NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL,
    "resultado" TEXT NOT NULL,
    "comentario" TEXT,
    "nota" TEXT,

    CONSTRAINT "TramiteEvento_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProyectoLegislativo_expediente_key" ON "ProyectoLegislativo"("expediente");

CREATE UNIQUE INDEX "ProyectoLegislativo_leyId_key" ON "ProyectoLegislativo"("leyId");

CREATE UNIQUE INDEX "TramiteEvento_proyectoId_camara_fecha_key" ON "TramiteEvento"("proyectoId", "camara", "fecha");

ALTER TABLE "ProyectoLegislativo" ADD CONSTRAINT "ProyectoLegislativo_leyId_fkey" FOREIGN KEY ("leyId") REFERENCES "Ley"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "TramiteEvento" ADD CONSTRAINT "TramiteEvento_proyectoId_fkey" FOREIGN KEY ("proyectoId") REFERENCES "ProyectoLegislativo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

