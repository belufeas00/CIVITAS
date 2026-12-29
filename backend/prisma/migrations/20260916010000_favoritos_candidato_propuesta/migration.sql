CREATE TABLE "FavoritoCandidato" (
    "usuarioId" TEXT NOT NULL,
    "candidatoId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FavoritoCandidato_pkey" PRIMARY KEY ("usuarioId","candidatoId")
);

CREATE TABLE "FavoritoPropuesta" (
    "usuarioId" TEXT NOT NULL,
    "propuestaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FavoritoPropuesta_pkey" PRIMARY KEY ("usuarioId","propuestaId")
);

ALTER TABLE "FavoritoCandidato" ADD CONSTRAINT "FavoritoCandidato_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FavoritoCandidato" ADD CONSTRAINT "FavoritoCandidato_candidatoId_fkey" FOREIGN KEY ("candidatoId") REFERENCES "Candidato"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "FavoritoPropuesta" ADD CONSTRAINT "FavoritoPropuesta_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FavoritoPropuesta" ADD CONSTRAINT "FavoritoPropuesta_propuestaId_fkey" FOREIGN KEY ("propuestaId") REFERENCES "Propuesta"("id") ON DELETE CASCADE ON UPDATE CASCADE;
