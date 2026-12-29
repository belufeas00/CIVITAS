import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Creando temas (si no existen)...");
  const temasData = [
    { nombre: "Economía", descripcion: "Política fiscal, impuestos, empleo y crecimiento." },
    { nombre: "Educación", descripcion: "Financiamiento educativo, currícula y acceso." },
    { nombre: "Seguridad", descripcion: "Políticas de seguridad ciudadana y justicia penal." },
    { nombre: "Salud", descripcion: "Sistema de salud público y privado." },
    { nombre: "Ambiente", descripcion: "Política ambiental y energética." },
  ];
  for (const t of temasData) {
    await prisma.tema.upsert({ where: { nombre: t.nombre }, update: {}, create: t });
  }

  console.log("Creando cargo (si no existe)...");
  await prisma.cargo.upsert({ where: { nombre: "Presidente" }, update: {}, create: { nombre: "Presidente" } });

  console.log("Creando partidos reales (si no existen)...");
  const partidosData = [
    { nombre: "Propuesta Republicana", siglas: "PRO", colorHex: "#FFD200", bloques: ["PRO"] },
    {
      nombre: "Unión Cívica Radical",
      siglas: "UCR",
      colorHex: "#DC2626",
      bloques: ["Unión Cívica Radical", "UCR - UNIÓN CÍVICA RADICAL"],
    },
    {
      nombre: "Frente de Todos",
      siglas: "FdT",
      colorHex: "#38BDF8",
      bloques: ["Frente de Todos", "Frente para la Victoria - PJ", "Unión por la Patria"],
    },
    {
      nombre: "Coalición Cívica",
      siglas: "CC",
      colorHex: "#F97316",
      bloques: ["Coalición Cívica", "Coalicion Civica"],
    },
    { nombre: "La Libertad Avanza", siglas: "LLA", colorHex: "#7C3AED", bloques: ["LA LIBERTAD AVANZA"] },
    { nombre: "Partido Justicialista", siglas: "PJ", colorHex: "#0038A8", bloques: ["JUSTICIALISTA"] },
  ];
  for (const p of partidosData) {
    const existente = await prisma.partidoPolitico.findFirst({ where: { nombre: p.nombre } });
    if (existente) {
      await prisma.partidoPolitico.update({
        where: { id: existente.id },
        data: { siglas: p.siglas, colorHex: p.colorHex, bloques: p.bloques },
      });
    } else {
      await prisma.partidoPolitico.create({ data: p });
    }
  }

  console.log("Seed completo.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
