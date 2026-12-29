import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const email = process.argv[2];
const quitar = process.argv.includes("--quitar");

if (!email || email.startsWith("--")) {
  console.error("Uso: npm run admin:asignar -- <email> [--quitar]");
  process.exit(1);
}

(async () => {
  const usuario = await prisma.usuario.findUnique({ where: { email } });
  if (!usuario) {
    console.error(`No hay ningún usuario registrado con el email ${email} (tiene que completar su perfil primero).`);
    process.exitCode = 1;
    return;
  }
  await prisma.usuario.update({ where: { id: usuario.id }, data: { rol: quitar ? "VOTANTE" : "ADMIN" } });
  console.log(`${email} ahora tiene rol ${quitar ? "VOTANTE" : "ADMIN"}.`);
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
