import { PrismaClient } from "@prisma/client";
import { iniciarSesionSenado } from "../src/leyes/senado-parlamentaria.util";
import {
  obtenerEstadoExpediente,
  derivarEstadoTramite,
  guardarEstadoProyecto,
} from "../src/leyes/proyectos-legislativos.lib";

const prisma = new PrismaClient();
const expedientePath = process.argv[2];

if (!expedientePath) {
  console.error("Uso: npx ts-node scripts/probar-estado-expediente.ts <numero.anio/origen/tipo>");
  process.exit(1);
}

(async () => {
  const sesion = await iniciarSesionSenado();
  const estado = await obtenerEstadoExpediente(sesion, `/parlamentario/comisiones/verExp/${expedientePath}`);
  console.log(JSON.stringify(estado, null, 2));
  console.log("Estado derivado:", derivarEstadoTramite(estado));

  const proyecto = await guardarEstadoProyecto(prisma, estado);
  console.log("Guardado:", proyecto);
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
