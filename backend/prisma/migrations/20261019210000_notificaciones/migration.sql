CREATE TYPE "TipoNotificacion" AS ENUM ('VOTACION_LEGISLADOR_FAVORITO', 'PROPUESTA_FAVORITA_ACTUALIZADA', 'CALENDARIO_ELECTORAL');

ALTER TABLE "Usuario" ADD COLUMN     "notifCalendario" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "notifPropuestas" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "notifVotaciones" BOOLEAN NOT NULL DEFAULT true;

CREATE TABLE "FavoritoLegislador" (
    "usuarioId" TEXT NOT NULL,
    "legisladorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FavoritoLegislador_pkey" PRIMARY KEY ("usuarioId","legisladorId")
);

CREATE TABLE "Notificacion" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "tipo" "TipoNotificacion" NOT NULL,
    "titulo" TEXT NOT NULL,
    "cuerpo" TEXT NOT NULL,
    "enlace" JSONB,
    "clave" TEXT NOT NULL,
    "leida" BOOLEAN NOT NULL DEFAULT false,
    "creadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notificacion_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DispositivoPush" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "plataforma" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DispositivoPush_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Notificacion_usuarioId_leida_creadaEn_idx" ON "Notificacion"("usuarioId", "leida", "creadaEn");

CREATE UNIQUE INDEX "Notificacion_usuarioId_clave_key" ON "Notificacion"("usuarioId", "clave");

CREATE UNIQUE INDEX "DispositivoPush_token_key" ON "DispositivoPush"("token");

ALTER TABLE "FavoritoLegislador" ADD CONSTRAINT "FavoritoLegislador_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "FavoritoLegislador" ADD CONSTRAINT "FavoritoLegislador_legisladorId_fkey" FOREIGN KEY ("legisladorId") REFERENCES "Legislador"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Notificacion" ADD CONSTRAINT "Notificacion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "DispositivoPush" ADD CONSTRAINT "DispositivoPush_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

