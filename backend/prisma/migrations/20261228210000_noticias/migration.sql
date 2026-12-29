CREATE TABLE "Noticia" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "resumen" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "imagenUrl" TEXT,
    "fuente" TEXT,
    "fuenteUrl" TEXT,
    "fecha" DATE NOT NULL,
    "hasta" DATE,
    "publicada" BOOLEAN NOT NULL DEFAULT true,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Noticia_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Noticia_fecha_idx" ON "Noticia"("fecha");
