import "dotenv/config";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { listen, tokenConfigSchema } from "@mapromet/platform";
import { PrismaClient } from "../generated/client";
import { PrismaAuthRepository } from "./repository";
import { AuthService } from "./auth";
import { createAuthApp } from "./app";
async function main() {
  const config = tokenConfigSchema.parse(process.env);
  const db = new PrismaClient();
  const repo = new PrismaAuthRepository(db);
  await repo.ready();
  const dummy = await bcrypt.hash(randomBytes(32).toString("hex"), 12);
  listen(
    createAuthApp(new AuthService(repo, config, dummy), repo),
    Number(process.env.PORT ?? 3001),
    () => db.$disconnect(),
  );
}
main().catch(() => {
  console.error("Auth no pudo iniciar: revisa configuración y migraciones");
  process.exit(1);
});
