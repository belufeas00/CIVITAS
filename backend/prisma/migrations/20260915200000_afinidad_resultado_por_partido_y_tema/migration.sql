ALTER TABLE "AfinidadUsuarioCandidato" DROP CONSTRAINT "AfinidadUsuarioCandidato_testId_fkey";

DROP TABLE "AfinidadUsuarioCandidato";

CREATE TABLE "AfinidadUsuarioPartido" (
    "id" TEXT NOT NULL,
    "testId" TEXT NOT NULL,
    "partidoId" TEXT NOT NULL,
    "temaId" TEXT NOT NULL,
    "porcentaje" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "AfinidadUsuarioPartido_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AfinidadUsuarioPartido_testId_partidoId_temaId_key" ON "AfinidadUsuarioPartido"("testId", "partidoId", "temaId");

ALTER TABLE "AfinidadUsuarioPartido" ADD CONSTRAINT "AfinidadUsuarioPartido_testId_fkey" FOREIGN KEY ("testId") REFERENCES "TestAfinidad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AfinidadUsuarioPartido" ADD CONSTRAINT "AfinidadUsuarioPartido_partidoId_fkey" FOREIGN KEY ("partidoId") REFERENCES "PartidoPolitico"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "AfinidadUsuarioPartido" ADD CONSTRAINT "AfinidadUsuarioPartido_temaId_fkey" FOREIGN KEY ("temaId") REFERENCES "Tema"("id") ON DELETE CASCADE ON UPDATE CASCADE;
