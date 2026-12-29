CREATE TYPE "VotoValor" AS ENUM ('AFIRMATIVO', 'NEGATIVO', 'ABSTENCION', 'AUSENTE');

CREATE TABLE "Legislador" (
    "id" TEXT NOT NULL,
    "nombreCompleto" TEXT NOT NULL,
    "personaIdHcdn" TEXT,
    "bloqueActual" TEXT,
    "distrito" TEXT,
    "candidatoId" TEXT,

    CONSTRAINT "Legislador_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Votacion" (
    "id" TEXT NOT NULL,
    "actaIdHcdn" TEXT NOT NULL,
    "nroPeriodo" INTEGER NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL,
    "hora" TEXT,
    "titulo" TEXT NOT NULL,
    "resultado" TEXT NOT NULL,
    "tipoMayoria" TEXT,
    "votosAfirmativos" INTEGER NOT NULL,
    "votosNegativos" INTEGER NOT NULL,
    "abstenciones" INTEGER NOT NULL,
    "ausentes" INTEGER NOT NULL,

    CONSTRAINT "Votacion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VotoLegislador" (
    "id" TEXT NOT NULL,
    "votacionId" TEXT NOT NULL,
    "legisladorId" TEXT NOT NULL,
    "voto" "VotoValor" NOT NULL,
    "bloqueAlVotar" TEXT,

    CONSTRAINT "VotoLegislador_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Legislador_nombreCompleto_key" ON "Legislador"("nombreCompleto");

CREATE UNIQUE INDEX "Legislador_candidatoId_key" ON "Legislador"("candidatoId");

CREATE UNIQUE INDEX "Votacion_actaIdHcdn_key" ON "Votacion"("actaIdHcdn");

CREATE UNIQUE INDEX "VotoLegislador_votacionId_legisladorId_key" ON "VotoLegislador"("votacionId", "legisladorId");

ALTER TABLE "Legislador" ADD CONSTRAINT "Legislador_candidatoId_fkey" FOREIGN KEY ("candidatoId") REFERENCES "Candidato"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "VotoLegislador" ADD CONSTRAINT "VotoLegislador_votacionId_fkey" FOREIGN KEY ("votacionId") REFERENCES "Votacion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "VotoLegislador" ADD CONSTRAINT "VotoLegislador_legisladorId_fkey" FOREIGN KEY ("legisladorId") REFERENCES "Legislador"("id") ON DELETE CASCADE ON UPDATE CASCADE;
