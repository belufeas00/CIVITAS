ALTER TABLE "Legislador" ADD COLUMN "dni" INTEGER;
CREATE UNIQUE INDEX "Legislador_dni_key" ON "Legislador"("dni");

CREATE TABLE "Candidatura" (
    "id" TEXT NOT NULL,
    "anio" INTEGER NOT NULL,
    "camara" "Camara" NOT NULL,
    "distrito" TEXT NOT NULL,
    "agrupacion" TEXT NOT NULL,
    "subcategoria" TEXT NOT NULL,
    "posicion" INTEGER NOT NULL,
    "nombreCompleto" TEXT NOT NULL,
    "dni" INTEGER NOT NULL,
    "genero" TEXT,
    "fechaNacimiento" TIMESTAMP(3),
    "legisladorId" TEXT,

    CONSTRAINT "Candidatura_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Candidatura_anio_camara_dni_key" ON "Candidatura"("anio", "camara", "dni");

ALTER TABLE "Candidatura" ADD CONSTRAINT "Candidatura_legisladorId_fkey" FOREIGN KEY ("legisladorId") REFERENCES "Legislador"("id") ON DELETE SET NULL ON UPDATE CASCADE;
