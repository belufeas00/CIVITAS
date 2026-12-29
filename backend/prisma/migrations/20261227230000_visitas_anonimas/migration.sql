CREATE TABLE "VisitaDiaria" (
    "dia" DATE NOT NULL,
    "plataforma" TEXT NOT NULL,
    "seccion" TEXT NOT NULL,
    "rangoEdad" TEXT NOT NULL DEFAULT '',
    "cantidad" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "VisitaDiaria_pkey" PRIMARY KEY ("dia","plataforma","seccion","rangoEdad")
);
