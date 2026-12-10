import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../generated/client";
const db = new PrismaClient();
async function main() {
  if (process.env.NODE_ENV === "production")
    throw new Error("Seed de desarrollo deshabilitado en producción");
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 12 || Buffer.byteLength(password) > 72)
    throw new Error("Define SEED_PASSWORD de 12 a 72 bytes");
  const passwordHash = await bcrypt.hash(password, 12);
  for (const [id, correo, rol] of [
    [
      "11111111-1111-4111-8111-111111111111",
      "cliente.a@example.test",
      "cliente",
    ],
    [
      "22222222-2222-4222-8222-222222222222",
      "cliente.b@example.test",
      "cliente",
    ],
    [
      "99999999-9999-4999-8999-999999999999",
      "admin@example.test",
      "administrador",
    ],
  ] as const) {
    await db.usuario.upsert({
      where: { id },
      update: {},
      create: { id, correo, rol, passwordHash },
    });
  }
  console.log(
    "Tres cuentas de prueba preparadas. Las cuentas existentes no fueron modificadas.",
  );
}
main().finally(() => db.$disconnect());
