import "dotenv/config";
import { PrismaClient } from "../generated/client";

if (process.env.NODE_ENV === "production" && process.env.ALLOW_PRODUCTION_SEED !== "true") {
  console.error(
    "[seed] Refusing to execute sample seed when NODE_ENV=production. Set ALLOW_PRODUCTION_SEED=true only for intentional bootstrapping."
  );
  process.exit(1);
}

const prisma = new PrismaClient();

export const SEED_USERS = {
  clienteA: "11111111-1111-4111-8111-111111111111",
  clienteB: "22222222-2222-4222-8222-222222222222",
  admin: "99999999-9999-4999-8999-999999999999",
} as const;

async function main(): Promise<void> {
  const clienteA = await prisma.cliente.upsert({
    where: { usuarioId: SEED_USERS.clienteA },
    update: {},
    create: {
      usuarioId: SEED_USERS.clienteA,
      razonSocial: "Envases Industriales del Valle S.A.S.",
      nit: "900123456-7",
      nombreContacto: "Laura Gómez",
      telefono: "+57 310 555 0101",
      correoContacto: "compras@envasesvalle.com",
      direcciones: {
        create: [
          {
            direccion: "Calle 15 # 32-45 Zona Industrial Acopi",
            ciudad: "Yumbo",
            departamento: "Valle del Cauca",
            pais: "Colombia",
            esPrincipal: true,
          },
          {
            direccion: "Carrera 40 # 12-80 Bodega 4",
            ciudad: "Cali",
            departamento: "Valle del Cauca",
            pais: "Colombia",
            esPrincipal: false,
          },
        ],
      },
    },
  });

  const clienteB = await prisma.cliente.upsert({
    where: { usuarioId: SEED_USERS.clienteB },
    update: {},
    create: {
      usuarioId: SEED_USERS.clienteB,
      razonSocial: "Distribuidora Plástica Pacífico Ltda.",
      nit: "800987654-3",
      nombreContacto: "Carlos Mendoza",
      telefono: "+57 315 555 0202",
      correoContacto: "logistica@plasticopacifico.com",
      direcciones: {
        create: [
          {
            direccion: "Avenida 3N # 45-10",
            ciudad: "Cali",
            departamento: "Valle del Cauca",
            pais: "Colombia",
            esPrincipal: true,
          },
        ],
      },
    },
  });

  console.log("Seed completed:", {
    clienteA: { id: clienteA.id, usuarioId: clienteA.usuarioId, nit: clienteA.nit },
    clienteB: { id: clienteB.id, usuarioId: clienteB.usuarioId, nit: clienteB.nit },
  });
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
